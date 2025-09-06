// User and Authentication Types
export interface User {
  id: string;
  _id?: string;
  email: string;
  name: string;
  phone?: string;
  role: 'passenger' | 'driver' | 'Passenger' | 'Driver';
  profileImage?: string;
  boatImage?: string;
  boatType?: string;
  boatId?: string;
  seats?: number;
  status?: string;
  createdAt: string;
  updatedAt: string;
  token?: string; // Add this line to support user.token
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  phone: string;
  role: 'passenger' | 'driver' | 'Passenger' | 'Driver';
  // For driver registration with image, use FormData instead of this type
}

// Trip Types
export interface Trip {
  id: string;
  _id?: string;
  from: string;
  to: string;
  date: string;
  time: string;
  price: number;
  seats: number;
  captain?: string;
  passengers?: string[];
  boatType?: string;
  boatId?: string;
  status: 'Not Started' | 'Started' | 'Completed' | 'Closed';
  closed?: boolean;
  image?: string;
  description?: string;
  rating?: number;
  type: 'public' | 'private';
  accepted?: boolean;
  location?: {
    lat: number;
    lng: number;
  };
  createdAt: string;
  updatedAt: string;
  // Populated fields
  captainUser?: User;
  passengerUsers?: User[];
}

export interface Location {
  latitude: number;
  longitude: number;
  address: string;
}

export interface CreateTripRequest {
  from: string;
  to: string;
  date: Date;
  time: string;
  seats: number;
  price?: number;
  description?: string;
  type?: 'public' | 'private';
  location?: {
    lat: number;
    lng: number;
  };
  startLat?: number;
  startLng?: number;
  image?: string;
  boatType?: string;
  boatId?: string;
}

// Offer Types
export interface Offer {
  id?: string;
  _id?: string;
  trip: string;
  captain: string;
  price: number;
  message?: string;
  status: 'pending' | 'accepted' | 'rejected' | 'counter';
  counterPrice?: number;
  createdAt: string;
  updatedAt: string;
  // Populated fields
  captainUser?: User;
}

export interface CreateOfferRequest {
  tripId: string;
  price: number;
  message: string;
}

export interface UpdateOfferRequest {
  price?: number;
  counterPrice?: number;
  message?: string;
}

// Booking Types
export interface Booking {
  id: string;
  tripId: string;
  passengerId: string;
  status: 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
  updatedAt: string;
  trip?: Trip;
  passenger?: User;
}

// Rating Types
export interface Rating {
  id: string;
  tripId: string;
  passengerId: string;
  captainId: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
  passenger?: User;
  captain?: User;
}

export interface CreateRatingRequest {
  tripId?: string;
  trip?: string;
  captainId?: string;
  captain?: string;
  passengerId?: string;
  passenger?: string;
  rating: number;
  comment?: string;
  review?: string;
}

// Chat Types
export interface ChatMessage {
  id: string;
  tripId: string;
  senderId: string;
  receiverId: string;
  message: string;
  createdAt: string;
  sender?: User;
  receiver?: User;
}

export interface SendMessageRequest {
  receiver: string;
  message: string;
  trip: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}