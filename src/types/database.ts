import { Timestamp, FieldValue } from 'firebase/firestore';

// ============================================
// NEW DATABASE TYPES (Extended Schema)
// ============================================

// Subscription Plans Collection
export interface SubscriptionPlan {
  plan_id: string; // PK
  plan_name: string;
  price: number;
  number_of_sessions: number;
  session_duration_minutes: number;
  therapist_customization_access: boolean;
  features: string[];
  created_at: Date | Timestamp | string | FieldValue;
}

// Therapist AIs Collection
export interface TherapistAI {
  ai_id: string; // PK
  ai_name: string;
  specialty: string;
  description?: string;
  personality_traits?: string[];
  default_communication_style?: string;
  avatar_url?: string;
  is_active: boolean;
  created_at: Date | Timestamp | string | FieldValue;
}

// Custom Therapist Profiles Collection
export interface CustomTherapistProfile {
  custom_profile_id: string; // PK
  user_id: string; // FK to users
  ai_id: string; // FK to therapist_ais
  custom_name: string;
  personality_traits: string[];
  communication_style: string;
  additional_instructions?: string;
  is_active: boolean;
  created_at: Date | Timestamp | string | FieldValue;
  updated_at?: Date | Timestamp | string | FieldValue;
}

// Overall Session Summaries Collection
export interface OverallSessionSummary {
  overall_summary_id: string; // PK
  user_id: string; // FK to users
  summary_period_start: Date | Timestamp | string;
  summary_period_end: Date | Timestamp | string;
  overall_summary: string;
  key_themes: string[];
  progress_notes?: string;
  sessions_included: string[]; // Array of session_ids
  total_sessions: number;
  total_duration_minutes: number;
  created_at: Date | Timestamp | string | FieldValue;
}

// Mental Health Resources Collection
export interface MentalHealthResource {
  resource_id: string; // PK
  title: string;
  type: 'article' | 'video' | 'podcast' | 'exercise' | 'hotline' | 'other';
  url: string;
  category: string; // e.g., 'anxiety', 'depression', 'stress', 'relationships'
  description?: string;
  author?: string;
  duration_minutes?: number; // For videos/podcasts
  difficulty_level?: 'beginner' | 'intermediate' | 'advanced';
  tags?: string[];
  is_active: boolean;
  created_at: Date | Timestamp | string | FieldValue;
}

// User Recommended Resources Collection
export interface UserRecommendedResource {
  recommendation_id: string; // PK
  user_id: string; // FK to users
  resource_id: string; // FK to mental_health_resources
  recommended_by: 'ai' | 'admin' | 'therapist'; // Who recommended it
  reason?: string; // Why it was recommended
  date_recommended: Date | Timestamp | string;
  is_completed: boolean;
  is_helpful?: boolean;
  user_notes?: string;
  created_at: Date | Timestamp | string | FieldValue;
  completed_at?: Date | Timestamp | string | FieldValue;
}

// ============================================
// EXTENDED SESSION TYPE (to work with new schema)
// ============================================

export interface ExtendedSession {
  session_id: string; // PK
  user_id: string; // FK to users
  ai_id?: string; // FK to therapist_ais (optional for now)
  custom_profile_id?: string; // FK to custom_therapist_profiles (optional)
  session_date: Date | Timestamp | string;
  mode: 'voice' | 'text' | 'hybrid';
  transcript?: string;
  summary?: string;
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date | Timestamp | string;
    sequence: number;
  }>;
  duration_minutes: number;
  feelings?: string[];
  mood_before?: string;
  mood_after?: string;
  start_time?: Date | Timestamp | string;
  end_time?: Date | Timestamp | string;
  created_at: Date | Timestamp | string | FieldValue;
}

// ============================================
// DATABASE COLLECTION NAMES (Constants)
// ============================================

export const COLLECTIONS = {
  USERS: 'users',
  SESSIONS: 'sessions',
  SUBSCRIPTION_PLANS: 'subscription_plans',
  THERAPIST_AIS: 'therapist_ais',
  CUSTOM_THERAPIST_PROFILES: 'custom_therapist_profiles',
  OVERALL_SESSION_SUMMARIES: 'overall_session_summaries',
  MENTAL_HEALTH_RESOURCES: 'mental_health_resources',
  USER_RECOMMENDED_RESOURCES: 'user_recommended_resources',
} as const;

// ============================================
// HELPER TYPES
// ============================================

export type CollectionName = typeof COLLECTIONS[keyof typeof COLLECTIONS];

// Re-export existing types for convenience
export type { User, Subscription, Session, Message, SubscriptionTier } from './index';

