import React, { createContext, useContext, useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { User, AuthResponse, LoginRequest, RegisterRequest } from '@/types/api';
import { authApi } from '@/services/api';
import { storageService } from '@/services/storage';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isRefreshing: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest | FormData) => Promise<void>; // <-- Allow FormData
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const hasInitialized = useRef(false);

  const isAuthenticated = !!user;

  const logout = useCallback(async (): Promise<void> => {
    try {
      await storageService.clearAll();
      setUser(null);
      hasInitialized.current = false; // Reset for next login
    } catch (error) {
      // console.error('Logout error:', error);
    }
  }, []);

  const loadStoredUser = useCallback(async () => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;
    try {
      // console.log('Loading stored user data...');
      const token = await storageService.getAuthToken();
      const userData = await storageService.getUserData();
      // console.log('Stored token:', token ? 'Found' : 'Not found');
      // console.log('Stored user data:', userData);
      if (token && userData) {
        // تحقق من وجود المستخدم في السيرفر
        try {
          const profile = await authApi.getProfile();
          if (!profile || !profile.id) {
            // المستخدم غير موجود في الداتا بيز
            await logout();
            return;
          }
          setUser({ ...profile, token }); // Add token to user object
          await storageService.setUserData(profile);
        } catch (err) {
          // إذا رجع 401 أو 404 أو أي خطأ، سجل خروج
          // console.log('User not found in backend, logging out...', err);
          await logout();
          return;
        }
      } else {
        // console.log('No stored user data found');
        await logout();
      }
    } catch (error) {
      // console.error('Error loading stored user:', error);
      await logout();
    } finally {
      setIsLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    loadStoredUser();
  }, [loadStoredUser]);

  const login = useCallback(async (credentials: LoginRequest): Promise<void> => {
    if (isLoading) return; // Prevent multiple simultaneous logins
    
    try {
      setIsLoading(true);
      // console.log('Login attempt for email:', credentials.email);
      
      const response: AuthResponse = await authApi.login(credentials);
      // console.log('Login response received:', response);
      
      await storageService.setAuthToken(response.token);
      await storageService.setUserData(response.user);
      
      // console.log('User data saved to storage, setting user in context:', response.user);
      setUser({ ...response.user, token: response.token }); // Add token to user object
    } catch (error) {
      // console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  const register = useCallback(async (data: RegisterRequest | FormData): Promise<void> => {
    if (isLoading) return; // Prevent multiple simultaneous registrations
    
    try {
      setIsLoading(true);
      // Log registration attempt for debugging
      if (data instanceof FormData) {
        // console.log('Registration attempt with FormData');
      } else {
        // console.log('Registration attempt for email:', data.email, 'with role:', data.role);
      }
      const response: AuthResponse = await authApi.register(data);
      // console.log('Registration response received:', response);
      // تحقق من وجود token و user في الرد
      if (!response || !response.token || !response.user) {
        // console.error('Registration response missing token or user:', response);
        throw new Error('Registration failed: Missing token or user in response.');
      }
      await storageService.setAuthToken(response.token);
      await storageService.setUserData(response.user);
      setUser({ ...response.user, token: response.token }); // Add token to user object
    } catch (error) {
      // console.error('Registration error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [isLoading]);

  // Prevent multiple simultaneous operations
  const operationInProgress = useRef(false);
  
  const safeLogin = useCallback(async (credentials: LoginRequest): Promise<void> => {
    if (operationInProgress.current) return;
    operationInProgress.current = true;
    
    try {
      await login(credentials);
    } finally {
      operationInProgress.current = false;
    }
  }, [login]);

  const safeRegister = useCallback(async (data: RegisterRequest | FormData): Promise<void> => {
    if (operationInProgress.current) return;
    operationInProgress.current = true;
    
    try {
      await register(data);
    } finally {
      operationInProgress.current = false;
    }
  }, [register]);

  const refreshProfile = useCallback(async (): Promise<void> => {
    if (isRefreshing) return; // Prevent multiple simultaneous refreshes
    
    try {
      setIsRefreshing(true);
      const profile = await authApi.getProfile();
      await storageService.setUserData(profile);
      setUser(profile);
    } catch (error) {
      // console.error('Profile refresh error:', error);
      throw error;
    } finally {
      setIsRefreshing(false);
    }
  }, [isRefreshing]);

  // Prevent multiple simultaneous profile refreshes
  const refreshProfileRef = useRef(false);
  const safeRefreshProfile = useCallback(async (): Promise<void> => {
    if (refreshProfileRef.current) return;
    refreshProfileRef.current = true;
    
    try {
      await refreshProfile();
    } finally {
      refreshProfileRef.current = false;
    }
  }, [refreshProfile]);

  const value: AuthContextType = useMemo(() => ({
    user,
    isLoading,
    isRefreshing,
    isAuthenticated,
    login: safeLogin,
    register: safeRegister,
    logout,
    refreshProfile: safeRefreshProfile,
  }), [user, isLoading, isRefreshing, isAuthenticated, safeLogin, safeRegister, logout, safeRefreshProfile]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};