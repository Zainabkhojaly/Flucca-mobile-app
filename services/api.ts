import axios, { AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ApiResponse,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
  Trip,
  CreateTripRequest,
  Offer,
  CreateOfferRequest,
  UpdateOfferRequest,
  Booking,
  Rating,
  CreateRatingRequest,
  ChatMessage,
  SendMessageRequest,
} from '@/types/api';
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || "http://localhost:5000";

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // Increased timeout to 60 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('auth_token');
    // console.log('API Request:', config.method?.toUpperCase(), config.url);
    // console.log('Auth token present:', !!token);
    // console.log('Auth token value:', token ? token.substring(0, 20) + '...' : 'null');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Silenced: No error log for API errors
    // console.error('API Error:', error.response?.status, error.response?.data);
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('user_data');
    }
    return Promise.reject(error);
  }
);

// Authentication API
export const authApi = {
  register: async (data: RegisterRequest | FormData): Promise<AuthResponse> => {
    let response;
    if (typeof FormData !== 'undefined' && data instanceof FormData) {
      response = await api.post('/api/auth/register', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    } else {
      response = await api.post('/api/auth/register', data);
    }
    return response.data.data;
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    // console.log('Login request data:', data);
    const response: AxiosResponse<ApiResponse<AuthResponse>> = await api.post('/api/auth/login', data);
    // console.log('Login response:', response.data);
    return response.data.data;
  },

  getProfile: async (): Promise<User> => {
    const response: AxiosResponse<ApiResponse<User>> = await api.get('/api/auth/profile');
    return response.data.data;
  },
};

// Trip API
export const tripApi = {
  getTrips: async (filters?: Record<string, any>): Promise<Trip[]> => {
    const response: AxiosResponse<Trip[]> = await api.get('/api/trips', { params: filters });
    return response.data;
  },

  getAvailablePrivateTrips: async (): Promise<Trip[]> => {
    const response: AxiosResponse<Trip[]> = await api.get('/api/trips/available-private');
    return response.data;
  },

  getMyTrips: async (): Promise<Trip[]> => {
    const response: AxiosResponse<Trip[]> = await api.get('/api/trips/my');
    return response.data;
  },

  getTripById: async (id: string): Promise<Trip> => {
    const response: AxiosResponse<Trip> = await api.get(`/api/trips/${id}`);
    return response.data;
  },

  createTrip: async (data: CreateTripRequest): Promise<Trip> => {
    const response: AxiosResponse<Trip> = await api.post('/api/trips', data);
    return response.data;
  },

  updateTrip: async (id: string, data: Partial<CreateTripRequest>): Promise<Trip> => {
    const response: AxiosResponse<Trip> = await api.put(`/api/trips/${id}`, data);
    return response.data;
  },

  deleteTrip: async (id: string): Promise<void> => {
    await api.delete(`/api/trips/${id}`);
  },

  updateTripStatus: async (id: string, status: Trip['status']): Promise<Trip> => {
    const response: AxiosResponse<Trip> = await api.patch(`/api/trips/${id}/status`, { status });
    return response.data;
  },

  updateTripLocation: async (id: string, location: { latitude: number; longitude: number }): Promise<Trip> => {
    const response: AxiosResponse<Trip> = await api.patch(`/api/trips/${id}/location`, location);
    return response.data;
  },

  getTripLocation: async (id: string): Promise<{ latitude: number; longitude: number }> => {
    const response: AxiosResponse<{ latitude: number; longitude: number }> = await api.get(`/api/trips/${id}/location`);
    return response.data;
  },

  acceptTrip: async (id: string): Promise<Trip> => {
    const response: AxiosResponse<Trip> = await api.patch(`/api/trips/${id}/accept`);
    return response.data;
  },
  getMyPrivateOfferTrips: async (): Promise<Trip[]> => {
    const response: AxiosResponse<Trip[]> = await api.get('/api/trips/my-private-offers');
    return response.data;
  },
};

// Offer API
export const offerApi = {
  getTripOffers: async (tripId: string): Promise<Offer[]> => {
    const response: AxiosResponse<Offer[]> = await api.get(`/api/trips/offers/trip/${tripId}`);
    return response.data;
  },

  createOffer: async (data: CreateOfferRequest): Promise<Offer> => {
    const response: AxiosResponse<Offer> = await api.post('/api/trips/offers', data);
    return response.data;
  },

  acceptOffer: async (id: string): Promise<Offer> => {
    const response: AxiosResponse<Offer> = await api.patch(`/api/offers/${id}/accept`);
    return response.data;
  },

  rejectOffer: async (id: string): Promise<Offer> => {
    const response: AxiosResponse<Offer> = await api.patch(`/api/offers/${id}/reject`);
    return response.data;
  },

  counterOffer: async (id: string, data: UpdateOfferRequest): Promise<Offer> => {
    const response: AxiosResponse<Offer> = await api.patch(`/api/trips/offers/${id}/counter`, data);
    return response.data;
  },
};

// Booking API
export const bookingApi = {
  getMyBookings: async (): Promise<Booking[]> => {
    const response: AxiosResponse<Booking[]> = await api.get('/api/bookings/my');
    return response.data;
  },

  getDriverBookings: async (): Promise<Booking[]> => {
    const response: AxiosResponse<Booking[]> = await api.get('/api/bookings/driver');
    return response.data;
  },

  bookTrip: async (data: { tripId: string; seats: number }): Promise<Booking> => {
    const response: AxiosResponse<Booking> = await api.post('/api/bookings', data);
    return response.data;
  },
};

// Rating API
export const ratingApi = {
  createRating: async (data: CreateRatingRequest): Promise<Rating> => {
    const response: AxiosResponse<Rating> = await api.post('/api/ratings', data);
    return response.data;
  },

  getCaptainRatings: async (captainId: string): Promise<Rating[]> => {
    const response: AxiosResponse<Rating[]> = await api.get(`/api/ratings/captain/${captainId}`);
    return response.data;
  },

  getRatingForTripPassenger: async (tripId: string, passengerId: string): Promise<Rating | null> => {
    const response: AxiosResponse<Rating | null> = await api.get(`/api/ratings/trip/${tripId}/passenger/${passengerId}`);
    return response.data;
  },
};

// Chat API
export const chatApi = {
  sendMessage: async (data: SendMessageRequest): Promise<ChatMessage> => {
    const response: AxiosResponse<ChatMessage> = await api.post('/api/chat', data);
    return response.data;
  },

  getMessages: async (userId: string, trip: string): Promise<ChatMessage[]> => {
    const params = { userId, trip };
    const response: AxiosResponse<ChatMessage[]> = await api.get('/api/chat', { params });
    return response.data;
  },
};

export default api;