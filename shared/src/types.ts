// ============================================
// ShiftFill Shared Types
// ============================================

// --- Enums ---

export enum UserType {
  BUSINESS = 'business',
  WORKER = 'worker',
}

export enum ShiftStatus {
  OPEN = 'open',
  MATCHED = 'matched',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum ShiftMatchStatus {
  OFFERED = 'offered',
  ACCEPTED = 'accepted',
  DECLINED = 'declined',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show',
}

export enum PaymentStatus {
  PENDING = 'pending',
  HELD = 'held',
  CAPTURED = 'captured',
  TRANSFERRED = 'transferred',
  REFUNDED = 'refunded',
  FAILED = 'failed',
}

export enum UrgencyLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum SkillCategory {
  KITCHEN = 'kitchen',
  RETAIL = 'retail',
  WAREHOUSE = 'warehouse',
  CLEANING = 'cleaning',
  EVENTS = 'events',
  CONSTRUCTION = 'construction',
  HOSPITALITY = 'hospitality',
  DELIVERY = 'delivery',
  OTHER = 'other',
}

export enum BusinessCategory {
  BAKERY = 'bakery',
  CAFE = 'cafe',
  RESTAURANT = 'restaurant',
  RETAIL = 'retail',
  SUPERMARKET = 'supermarket',
  WAREHOUSE = 'warehouse',
  EVENT_VENUE = 'event_venue',
  CATERING = 'catering',
  HOTEL = 'hotel',
  CLEANING = 'cleaning',
  CONSTRUCTION = 'construction',
  OTHER = 'other',
}

// --- Interfaces ---

export interface Location {
  latitude: number;
  longitude: number;
  address: string;
}

export interface User {
  id: string;
  email: string;
  phone: string;
  type: UserType;
  verified: boolean;
  phoneVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface BusinessProfile {
  id: string;
  userId: string;
  name: string;
  category: BusinessCategory;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  logoUrl?: string;
  ratingAvg: number;
  totalShiftsPosted: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkerProfile {
  id: string;
  userId: string;
  name: string;
  bio: string;
  photoUrl?: string;
  ratingAvg: number;
  reliabilityScore: number;
  totalShiftsCompleted: number;
  hourlyRateMin: number;
  travelRadiusKm: number;
  skills: WorkerSkill[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
}

export interface WorkerSkill {
  id: string;
  workerId: string;
  skillId: string;
  skill?: Skill;
  verified: boolean;
  yearsExperience: number;
}

export interface Shift {
  id: string;
  businessId: string;
  business?: BusinessProfile;
  title: string;
  description: string;
  requiredSkills: string[];
  startTime: Date;
  endTime: Date;
  hourlyRate: number;
  status: ShiftStatus;
  latitude: number;
  longitude: number;
  address: string;
  urgencyLevel: UrgencyLevel;
  createdAt: Date;
  updatedAt: Date;
}

export interface ShiftMatch {
  id: string;
  shiftId: string;
  shift?: Shift;
  workerId: string;
  worker?: WorkerProfile;
  matchScore: number;
  status: ShiftMatchStatus;
  checkInTime?: Date;
  checkOutTime?: Date;
  checkInLat?: number;
  checkInLng?: number;
  checkOutLat?: number;
  checkOutLng?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Payment {
  id: string;
  shiftMatchId: string;
  amount: number;
  platformFee: number;
  workerPayout: number;
  status: PaymentStatus;
  stripePaymentIntentId?: string;
  payoutDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Review {
  id: string;
  shiftMatchId: string;
  reviewerId: string;
  revieweeId: string;
  rating: number;
  comment?: string;
  createdAt: Date;
}

export interface WorkerAvailability {
  id: string;
  workerId: string;
  dayOfWeek: number; // 0=Sunday, 6=Saturday
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  isAvailable: boolean;
}

export interface ChatMessage {
  id: string;
  shiftMatchId: string;
  senderId: string;
  content: string;
  readAt?: Date;
  createdAt: Date;
}

// --- DTOs ---

export interface RegisterDto {
  email: string;
  phone: string;
  password: string;
  type: UserType;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface CreateBusinessProfileDto {
  name: string;
  category: BusinessCategory;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  logoUrl?: string;
}

export interface CreateWorkerProfileDto {
  name: string;
  bio: string;
  photoUrl?: string;
  hourlyRateMin: number;
  travelRadiusKm: number;
  skillIds: string[];
}

export interface CreateShiftDto {
  title: string;
  description: string;
  requiredSkillIds: string[];
  startTime: string;
  endTime: string;
  hourlyRate: number;
  latitude: number;
  longitude: number;
  address: string;
  urgencyLevel: UrgencyLevel;
}

export interface NearbyShiftsQueryDto {
  latitude: number;
  longitude: number;
  radiusKm: number;
  skillIds?: string[];
  minPay?: number;
  maxPay?: number;
}

export interface MatchResult {
  worker: WorkerProfile;
  score: number;
  distance: number;
  breakdown: {
    proximity: number;
    skillMatch: number;
    rating: number;
    reliability: number;
    experience: number;
    responseSpeed: number;
  };
}

export interface CheckInDto {
  latitude: number;
  longitude: number;
}

export interface CreateReviewDto {
  rating: number;
  comment?: string;
}

// --- API Response ---

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// --- Constants ---

export const MATCHING_WEIGHTS = {
  PROXIMITY: 0.25,
  SKILL_MATCH: 0.30,
  RATING: 0.20,
  RELIABILITY: 0.15,
  EXPERIENCE: 0.05,
  RESPONSE_SPEED: 0.05,
};

export const PLATFORM_FEES = {
  BUSINESS_FEE_PERCENT: 0.10,
  WORKER_FEE_PERCENT: 0.05,
  INSTANT_PAYOUT_FEE_PERCENT: 0.02,
};

export const CHECK_IN_RADIUS_METERS = 200;

export const MAX_SHIFT_DURATION_HOURS = 16;
export const MIN_HOURLY_RATE = 10;
export const MAX_HOURLY_RATE = 100;
export const DEFAULT_SEARCH_RADIUS_KM = 25;
