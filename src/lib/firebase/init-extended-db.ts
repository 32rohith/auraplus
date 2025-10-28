import { db } from './config';
import { collection, doc, setDoc, getDocs, Timestamp } from 'firebase/firestore';
import { 
  COLLECTIONS,
  SubscriptionPlan,
  TherapistAI,
  MentalHealthResource 
} from '@/types/database';

// ============================================
// SEED DATA FOR NEW COLLECTIONS
// ============================================

const SUBSCRIPTION_PLANS_SEED: Omit<SubscriptionPlan, 'created_at'>[] = [
  {
    plan_id: 'free',
    plan_name: 'Free',
    price: 0,
    number_of_sessions: 3,
    session_duration_minutes: 10,
    therapist_customization_access: false,
    features: [
      'Basic AI therapy sessions',
      '3 sessions per month',
      '10 minutes per session',
      'Basic session history',
    ],
  },
  {
    plan_id: 'plus',
    plan_name: 'Plus',
    price: 12,
    number_of_sessions: 8,
    session_duration_minutes: 20,
    therapist_customization_access: true,
    features: [
      'Advanced AI therapy sessions',
      '8 sessions per month',
      '20 minutes per session',
      'Extended session history',
      'Customize therapist personality',
      'Session summaries',
    ],
  },
  {
    plan_id: 'pro',
    plan_name: 'Pro',
    price: 20,
    number_of_sessions: 20,
    session_duration_minutes: 30,
    therapist_customization_access: true,
    features: [
      'Premium AI therapy sessions',
      '20 sessions per month',
      '30 minutes per session',
      'Full session history',
      'Full therapist customization',
      'Detailed session analytics',
      'Personalized resource recommendations',
      'Priority support',
    ],
  },
];

const THERAPIST_AIS_SEED: Omit<TherapistAI, 'created_at'>[] = [
  {
    ai_id: 'general-therapist',
    ai_name: 'Dr. Aura',
    specialty: 'General Mental Health',
    description: 'A compassionate AI therapist specializing in general mental health support, anxiety, and stress management.',
    personality_traits: ['empathetic', 'patient', 'supportive', 'insightful'],
    default_communication_style: 'warm and conversational',
    is_active: true,
  },
  {
    ai_id: 'cbt-specialist',
    ai_name: 'Dr. Cognitive',
    specialty: 'Cognitive Behavioral Therapy',
    description: 'An AI therapist trained in CBT techniques for restructuring negative thought patterns.',
    personality_traits: ['structured', 'analytical', 'encouraging', 'practical'],
    default_communication_style: 'solution-focused',
    is_active: true,
  },
  {
    ai_id: 'mindfulness-coach',
    ai_name: 'Serenity',
    specialty: 'Mindfulness & Meditation',
    description: 'A calming AI guide focused on mindfulness practices and meditation techniques.',
    personality_traits: ['calm', 'peaceful', 'gentle', 'present'],
    default_communication_style: 'slow and soothing',
    is_active: true,
  },
  {
    ai_id: 'relationship-counselor',
    ai_name: 'Dr. Connect',
    specialty: 'Relationships & Communication',
    description: 'An AI therapist specializing in relationship dynamics and communication skills.',
    personality_traits: ['understanding', 'balanced', 'diplomatic', 'wise'],
    default_communication_style: 'balanced and thoughtful',
    is_active: true,
  },
];

const MENTAL_HEALTH_RESOURCES_SEED: Omit<MentalHealthResource, 'created_at'>[] = [
  {
    resource_id: 'breathing-exercise-1',
    title: '4-7-8 Breathing Technique',
    type: 'exercise',
    url: 'https://www.healthline.com/health/4-7-8-breathing',
    category: 'anxiety',
    description: 'A simple breathing exercise to reduce anxiety and promote relaxation.',
    duration_minutes: 5,
    difficulty_level: 'beginner',
    tags: ['breathing', 'anxiety', 'relaxation', 'quick'],
    is_active: true,
  },
  {
    resource_id: 'crisis-hotline-988',
    title: '988 Suicide & Crisis Lifeline',
    type: 'hotline',
    url: 'tel:988',
    category: 'crisis',
    description: '24/7 free and confidential support for people in distress.',
    tags: ['crisis', 'emergency', 'support', '24/7'],
    is_active: true,
  },
  {
    resource_id: 'mindfulness-meditation',
    title: 'Introduction to Mindfulness Meditation',
    type: 'video',
    url: 'https://www.youtube.com/watch?v=6p_yaNFSYao',
    category: 'mindfulness',
    description: 'A beginner-friendly guide to starting a mindfulness meditation practice.',
    duration_minutes: 10,
    difficulty_level: 'beginner',
    tags: ['mindfulness', 'meditation', 'stress', 'beginners'],
    is_active: true,
  },
  {
    resource_id: 'cognitive-distortions-article',
    title: 'Understanding Cognitive Distortions',
    type: 'article',
    url: 'https://psychcentral.com/lib/cognitive-distortions-negative-thinking',
    category: 'cbt',
    description: 'Learn about common thought patterns that contribute to anxiety and depression.',
    difficulty_level: 'intermediate',
    tags: ['cbt', 'thoughts', 'anxiety', 'depression'],
    is_active: true,
  },
  {
    resource_id: 'sleep-hygiene-guide',
    title: 'Sleep Hygiene Tips',
    type: 'article',
    url: 'https://www.sleepfoundation.org/sleep-hygiene',
    category: 'sleep',
    description: 'Evidence-based practices for improving sleep quality.',
    difficulty_level: 'beginner',
    tags: ['sleep', 'health', 'routine', 'wellness'],
    is_active: true,
  },
  {
    resource_id: 'progressive-muscle-relaxation',
    title: 'Progressive Muscle Relaxation',
    type: 'exercise',
    url: 'https://www.verywellmind.com/how-do-i-practice-progressive-muscle-relaxation-3024400',
    category: 'stress',
    description: 'A technique for reducing physical tension and stress.',
    duration_minutes: 15,
    difficulty_level: 'beginner',
    tags: ['relaxation', 'stress', 'tension', 'body'],
    is_active: true,
  },
];

// ============================================
// INITIALIZATION FUNCTIONS
// ============================================

/**
 * Initialize subscription_plans collection with seed data
 */
export async function initializeSubscriptionPlans() {
  console.log('Initializing subscription_plans collection...');
  
  try {
    const plansRef = collection(db, COLLECTIONS.SUBSCRIPTION_PLANS);
    const existingPlans = await getDocs(plansRef);
    
    if (existingPlans.size > 0) {
      console.log(`✓ subscription_plans already has ${existingPlans.size} documents. Skipping initialization.`);
      return { success: true, created: 0, existing: existingPlans.size };
    }
    
    let created = 0;
    for (const plan of SUBSCRIPTION_PLANS_SEED) {
      const planDoc = doc(db, COLLECTIONS.SUBSCRIPTION_PLANS, plan.plan_id);
      await setDoc(planDoc, {
        ...plan,
        created_at: Timestamp.now(),
      });
      created++;
      console.log(`  ✓ Created plan: ${plan.plan_name}`);
    }
    
    console.log(`✓ Successfully created ${created} subscription plans`);
    return { success: true, created, existing: 0 };
  } catch (error) {
    console.error('Error initializing subscription_plans:', error);
    return { success: false, error };
  }
}

/**
 * Initialize therapist_ais collection with seed data
 */
export async function initializeTherapistAIs(force = false) {
  console.log('Initializing therapist_ais collection...');
  
  try {
    const aisRef = collection(db, COLLECTIONS.THERAPIST_AIS);
    const existingAIs = await getDocs(aisRef);
    
    if (existingAIs.size > 0 && !force) {
      console.log(`✓ therapist_ais already has ${existingAIs.size} documents. Skipping initialization.`);
      // Log existing data for debugging
      existingAIs.forEach(doc => {
        console.log(`  - ${doc.id}:`, doc.data());
      });
      return { success: true, created: 0, existing: existingAIs.size };
    }
    
    let created = 0;
    for (const ai of THERAPIST_AIS_SEED) {
      const aiDoc = doc(db, COLLECTIONS.THERAPIST_AIS, ai.ai_id);
      const aiData = {
        ai_name: ai.ai_name,
        specialty: ai.specialty,
        description: ai.description || '',
        personality_traits: ai.personality_traits || [],
        default_communication_style: ai.default_communication_style || '',
        avatar_url: ai.avatar_url || '',
        is_active: ai.is_active !== false,
        created_at: Timestamp.now(),
      };
      
      await setDoc(aiDoc, aiData, { merge: true });
      created++;
      console.log(`  ✓ Created AI therapist: ${ai.ai_name} (${ai.ai_id})`);
    }
    
    console.log(`✓ Successfully created ${created} AI therapists`);
    return { success: true, created, existing: 0 };
  } catch (error) {
    console.error('Error initializing therapist_ais:', error);
    return { success: false, error };
  }
}

/**
 * Initialize mental_health_resources collection with seed data
 */
export async function initializeMentalHealthResources(force = false) {
  console.log('Initializing mental_health_resources collection...');
  
  try {
    const resourcesRef = collection(db, COLLECTIONS.MENTAL_HEALTH_RESOURCES);
    const existingResources = await getDocs(resourcesRef);
    
    if (existingResources.size > 0 && !force) {
      console.log(`✓ mental_health_resources already has ${existingResources.size} documents. Skipping initialization.`);
      return { success: true, created: 0, existing: existingResources.size };
    }
    
    let created = 0;
    for (const resource of MENTAL_HEALTH_RESOURCES_SEED) {
      const resourceDoc = doc(db, COLLECTIONS.MENTAL_HEALTH_RESOURCES, resource.resource_id);
      const resourceData = {
        title: resource.title,
        type: resource.type,
        url: resource.url,
        category: resource.category,
        description: resource.description || '',
        author: resource.author || '',
        duration_minutes: resource.duration_minutes || 0,
        difficulty_level: resource.difficulty_level || 'beginner',
        tags: resource.tags || [],
        is_active: resource.is_active !== false,
        created_at: Timestamp.now(),
      };
      
      await setDoc(resourceDoc, resourceData, { merge: true });
      created++;
      console.log(`  ✓ Created resource: ${resource.title}`);
    }
    
    console.log(`✓ Successfully created ${created} mental health resources`);
    return { success: true, created, existing: 0 };
  } catch (error) {
    console.error('Error initializing mental_health_resources:', error);
    return { success: false, error };
  }
}

/**
 * Initialize all new collections
 * This function is safe to run multiple times - it won't overwrite existing data
 */
export async function initializeExtendedDatabase() {
  console.log('\n========================================');
  console.log('🚀 Initializing Extended Database');
  console.log('========================================\n');
  
  const results = {
    subscription_plans: await initializeSubscriptionPlans(),
    therapist_ais: await initializeTherapistAIs(),
    mental_health_resources: await initializeMentalHealthResources(),
  };
  
  console.log('\n========================================');
  console.log('✅ Database Initialization Complete');
  console.log('========================================\n');
  console.log('Summary:');
  console.log(`  Subscription Plans: ${results.subscription_plans.created} created, ${results.subscription_plans.existing} existing`);
  console.log(`  Therapist AIs: ${results.therapist_ais.created} created, ${results.therapist_ais.existing} existing`);
  console.log(`  Mental Health Resources: ${results.mental_health_resources.created} created, ${results.mental_health_resources.existing} existing`);
  console.log('\nNote: User-specific collections (custom_therapist_profiles, user_recommended_resources,');
  console.log('overall_session_summaries) will be created as users interact with the application.\n');
  
  return results;
}

