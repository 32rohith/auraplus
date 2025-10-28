# Aura Plus - Extended Database Schema

## Overview

This document describes the complete database schema for the Aura Plus AI Therapy application using Firebase Firestore.

## Collections Overview

| Collection | Purpose | Status |
|------------|---------|--------|
| `users` | User accounts and profiles | ✅ Existing (Preserved) |
| `sessions` | Therapy session records | ✅ Existing (Preserved) |
| `subscription_plans` | Available subscription tiers | 🆕 New |
| `therapist_ais` | AI therapist profiles | 🆕 New |
| `custom_therapist_profiles` | User-customized AI therapists | 🆕 New |
| `overall_session_summaries` | Periodic therapy summaries | 🆕 New |
| `mental_health_resources` | Wellness resources library | 🆕 New |
| `user_recommended_resources` | Personalized recommendations | 🆕 New |

---

## Collection Details

### 1. `users` (Existing - Preserved)

**Purpose:** Store user account information, authentication data, and subscription details.

**Schema:**
```typescript
{
  // Document ID = Firebase Auth UID
  id: string,
  email: string | null,
  name: string,
  created_at: Timestamp,
  last_login: Timestamp,
  subscription: {
    tier: 'free' | 'plus' | 'pro',
    sessions_limit: number,
    sessions_used: number,
    session_duration_limit: number, // minutes
    renewal_date: Timestamp,
    status?: 'active' | 'canceled' | 'past_due',
    payment_id?: string
  },
  preferences?: {
    notifications: boolean,
    darkMode: boolean,
    language?: string,
    voice_enabled?: boolean
  },
  therapist_context?: string,
  profile_image_url?: string,
  total_sessions?: number,
  total_session_minutes?: number,
  updated_at?: Timestamp
}
```

**Indexes:**
- Primary: Document ID (automatic)
- Recommended: `email` (for lookups)

**Status:** ✅ Existing - No changes to existing data

---

### 2. `sessions` (Existing - Preserved)

**Purpose:** Store individual therapy session records with conversation history.

**Schema:**
```typescript
{
  // Auto-generated document ID
  session_id: string,
  user_id: string, // FK to users
  date: Timestamp,
  duration_minutes: number,
  start_time: Timestamp,
  end_time: Timestamp,
  summary: string,
  messages: [
    {
      role: 'user' | 'assistant',
      content: string,
      timestamp: Timestamp,
      sequence: number
    }
  ],
  feelings?: string[],
  // New fields (optional, for future use)
  ai_id?: string, // FK to therapist_ais
  custom_profile_id?: string, // FK to custom_therapist_profiles
  mode?: 'voice' | 'text' | 'hybrid',
  created_at: Timestamp
}
```

**Indexes:**
- Primary: Document ID (automatic)
- Composite: `user_id` + `created_at` (desc) - For user session history
- Single: `user_id` - For filtering by user

**Status:** ✅ Existing - Extended with optional new fields

---

### 3. `subscription_plans` (New)

**Purpose:** Define available subscription tiers with features and pricing.

**Schema:**
```typescript
{
  plan_id: string, // PK: 'free', 'plus', 'pro'
  plan_name: string,
  price: number,
  number_of_sessions: number,
  session_duration_minutes: number,
  therapist_customization_access: boolean,
  features: string[],
  created_at: Timestamp
}
```

**Seed Data:**
| Plan ID | Name | Price | Sessions | Duration | Customization |
|---------|------|-------|----------|----------|---------------|
| free | Free | $0 | 3/month | 10 min | ❌ |
| plus | Plus | $12 | 8/month | 20 min | ✅ |
| pro | Pro | $20 | 20/month | 30 min | ✅ |

**Indexes:**
- Primary: `plan_id` (document ID)

**Status:** 🆕 New - Created by initialization script

---

### 4. `therapist_ais` (New)

**Purpose:** Store pre-configured AI therapist personalities and specialties.

**Schema:**
```typescript
{
  ai_id: string, // PK
  ai_name: string,
  specialty: string,
  description: string,
  personality_traits: string[],
  default_communication_style: string,
  avatar_url?: string,
  is_active: boolean,
  created_at: Timestamp
}
```

**Seed Data:**
- **Dr. Aura** - General Mental Health
- **Dr. Cognitive** - Cognitive Behavioral Therapy
- **Serenity** - Mindfulness & Meditation
- **Dr. Connect** - Relationships & Communication

**Indexes:**
- Primary: `ai_id` (document ID)
- Recommended: `is_active` (for filtering active therapists)

**Status:** 🆕 New - Created by initialization script

---

### 5. `custom_therapist_profiles` (New)

**Purpose:** Store user-customized AI therapist configurations.

**Schema:**
```typescript
{
  custom_profile_id: string, // PK (auto-generated)
  user_id: string, // FK to users
  ai_id: string, // FK to therapist_ais
  custom_name: string,
  personality_traits: string[],
  communication_style: string,
  additional_instructions?: string,
  is_active: boolean,
  created_at: Timestamp,
  updated_at?: Timestamp
}
```

**Indexes:**
- Primary: `custom_profile_id` (document ID)
- Composite: `user_id` + `is_active`
- Single: `user_id`

**Status:** 🆕 New - Created when users customize therapists (requires Plus or Pro)

---

### 6. `overall_session_summaries` (New)

**Purpose:** Store periodic summaries of multiple therapy sessions.

**Schema:**
```typescript
{
  overall_summary_id: string, // PK (auto-generated)
  user_id: string, // FK to users
  summary_period_start: Timestamp,
  summary_period_end: Timestamp,
  overall_summary: string,
  key_themes: string[],
  progress_notes?: string,
  sessions_included: string[], // Array of session_ids
  total_sessions: number,
  total_duration_minutes: number,
  created_at: Timestamp
}
```

**Indexes:**
- Primary: `overall_summary_id` (document ID)
- Composite: `user_id` + `summary_period_start` (desc)
- Single: `user_id`

**Status:** 🆕 New - Generated periodically by the system

---

### 7. `mental_health_resources` (New)

**Purpose:** Library of curated mental health resources (articles, videos, exercises, etc.).

**Schema:**
```typescript
{
  resource_id: string, // PK
  title: string,
  type: 'article' | 'video' | 'podcast' | 'exercise' | 'hotline' | 'other',
  url: string,
  category: string, // 'anxiety', 'depression', 'stress', 'relationships', etc.
  description?: string,
  author?: string,
  duration_minutes?: number,
  difficulty_level?: 'beginner' | 'intermediate' | 'advanced',
  tags?: string[],
  is_active: boolean,
  created_at: Timestamp
}
```

**Seed Data Includes:**
- Breathing exercises
- Crisis hotlines (988)
- Mindfulness meditation guides
- CBT resources
- Sleep hygiene tips
- Relaxation techniques

**Indexes:**
- Primary: `resource_id` (document ID)
- Single: `category`
- Single: `type`
- Single: `is_active`
- Array: `tags`

**Status:** 🆕 New - Created by initialization script with 6 initial resources

---

### 8. `user_recommended_resources` (New)

**Purpose:** Track personalized resource recommendations for each user.

**Schema:**
```typescript
{
  recommendation_id: string, // PK (auto-generated)
  user_id: string, // FK to users
  resource_id: string, // FK to mental_health_resources
  recommended_by: 'ai' | 'admin' | 'therapist',
  reason?: string,
  date_recommended: Timestamp,
  is_completed: boolean,
  is_helpful?: boolean,
  user_notes?: string,
  created_at: Timestamp,
  completed_at?: Timestamp
}
```

**Indexes:**
- Primary: `recommendation_id` (document ID)
- Composite: `user_id` + `is_completed`
- Composite: `user_id` + `date_recommended` (desc)
- Single: `user_id`

**Status:** 🆕 New - Created when AI/admin recommends resources to users

---

## Relationships

```
users (1) ──< (N) sessions
users (1) ──< (N) custom_therapist_profiles
users (1) ──< (N) overall_session_summaries
users (1) ──< (N) user_recommended_resources

subscription_plans (1) ──< (N) users (via subscription.tier)

therapist_ais (1) ──< (N) custom_therapist_profiles
therapist_ais (1) ──< (N) sessions (optional)

mental_health_resources (1) ──< (N) user_recommended_resources

custom_therapist_profiles (1) ──< (N) sessions (optional)
```

---

## Migration & Initialization

### Initial Setup

1. **Run the initialization script:**
   ```bash
   # Visit in browser:
   http://localhost:3000/admin/init-db
   ```

2. **What gets created:**
   - ✅ `subscription_plans` with 3 plans
   - ✅ `therapist_ais` with 4 AI profiles
   - ✅ `mental_health_resources` with 6 resources

3. **What stays the same:**
   - ✅ All existing `users` data
   - ✅ All existing `sessions` data
   - ✅ No data loss or modifications

### User-Specific Collections

These collections are created automatically as users interact with features:

- `custom_therapist_profiles` - When user customizes a therapist (Plus/Pro only)
- `user_recommended_resources` - When AI recommends resources
- `overall_session_summaries` - Generated periodically by the system

---

## Security Rules (Firestore)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users collection
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Sessions collection
    match /sessions/{sessionId} {
      allow read: if request.auth != null && 
                     resource.data.user_id == request.auth.uid;
      allow create: if request.auth != null && 
                      request.resource.data.user_id == request.auth.uid;
    }
    
    // Subscription plans (read-only for all authenticated users)
    match /subscription_plans/{planId} {
      allow read: if request.auth != null;
    }
    
    // Therapist AIs (read-only for all authenticated users)
    match /therapist_ais/{aiId} {
      allow read: if request.auth != null;
    }
    
    // Custom therapist profiles
    match /custom_therapist_profiles/{profileId} {
      allow read, write: if request.auth != null && 
                            resource.data.user_id == request.auth.uid;
    }
    
    // Overall session summaries
    match /overall_session_summaries/{summaryId} {
      allow read: if request.auth != null && 
                     resource.data.user_id == request.auth.uid;
    }
    
    // Mental health resources (read-only for all authenticated users)
    match /mental_health_resources/{resourceId} {
      allow read: if request.auth != null;
    }
    
    // User recommended resources
    match /user_recommended_resources/{recommendationId} {
      allow read, write: if request.auth != null && 
                            resource.data.user_id == request.auth.uid;
    }
  }
}
```

---

## Usage Examples

### TypeScript Usage

```typescript
import { db } from '@/lib/firebase/config';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { COLLECTIONS } from '@/types/database';

// Get subscription plans
const plansQuery = query(collection(db, COLLECTIONS.SUBSCRIPTION_PLANS));
const plansSnapshot = await getDocs(plansQuery);

// Get user's custom therapist profiles
const profilesQuery = query(
  collection(db, COLLECTIONS.CUSTOM_THERAPIST_PROFILES),
  where('user_id', '==', userId),
  where('is_active', '==', true)
);
const profilesSnapshot = await getDocs(profilesQuery);

// Get recommended resources for user
const recommendationsQuery = query(
  collection(db, COLLECTIONS.USER_RECOMMENDED_RESOURCES),
  where('user_id', '==', userId),
  where('is_completed', '==', false)
);
const recommendationsSnapshot = await getDocs(recommendationsQuery);
```

---

## Maintenance

### Regular Tasks

1. **Monthly:** Reset `sessions_used` counter for all users
2. **Weekly:** Generate `overall_session_summaries` for active users
3. **Daily:** Check for and recommend relevant `mental_health_resources`

### Backup Strategy

- Firebase automatic backups enabled
- Export important collections weekly
- Test restore procedures monthly

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Initial | Basic users and sessions |
| 2.0 | Oct 2025 | Extended schema with 6 new collections |

---

## Support

For database issues or questions:
- Check Firebase Console: https://console.firebase.google.com/
- Review logs in `/admin/init-db` page
- Consult this documentation

