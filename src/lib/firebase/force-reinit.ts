// Force re-initialization utility
// Run this if you need to completely reset the database

import { db } from './config';
import { collection, getDocs, deleteDoc } from 'firebase/firestore';
import { COLLECTIONS } from '@/types/database';
import { initializeExtendedDatabase } from './init-extended-db';

export async function forceReinitialize() {
  console.log('🔄 Force re-initializing database...');
  
  try {
    // Delete existing documents in new collections
    const collections = [
      COLLECTIONS.SUBSCRIPTION_PLANS,
      COLLECTIONS.THERAPIST_AIS,
      COLLECTIONS.MENTAL_HEALTH_RESOURCES,
    ];
    
    for (const collectionName of collections) {
      console.log(`Clearing ${collectionName}...`);
      const ref = collection(db, collectionName);
      const snapshot = await getDocs(ref);
      
      for (const doc of snapshot.docs) {
        await deleteDoc(doc.ref);
        console.log(`  ✓ Deleted ${doc.id}`);
      }
    }
    
    // Re-initialize
    console.log('Re-initializing with fresh data...');
    await initializeExtendedDatabase();
    
    console.log('✅ Force re-initialization complete!');
    return { success: true };
  } catch (error) {
    console.error('❌ Force re-initialization failed:', error);
    return { success: false, error };
  }
}

// Helper function to check data
export async function checkDatabaseData() {
  console.log('🔍 Checking database data...');
  
  try {
    // Check therapists
    const therapistsRef = collection(db, COLLECTIONS.THERAPIST_AIS);
    const therapistsSnap = await getDocs(therapistsRef);
    console.log(`\n📋 Therapist AIs (${therapistsSnap.size} documents):`);
    therapistsSnap.forEach(doc => {
      const data = doc.data();
      console.log(`  - ${doc.id}: ${data.ai_name} (${data.specialty})`);
    });
    
    // Check resources
    const resourcesRef = collection(db, COLLECTIONS.MENTAL_HEALTH_RESOURCES);
    const resourcesSnap = await getDocs(resourcesRef);
    console.log(`\n📚 Mental Health Resources (${resourcesSnap.size} documents):`);
    resourcesSnap.forEach(doc => {
      const data = doc.data();
      console.log(`  - ${doc.id}: ${data.title} (${data.type})`);
    });
    
    // Check subscription plans
    const plansRef = collection(db, COLLECTIONS.SUBSCRIPTION_PLANS);
    const plansSnap = await getDocs(plansRef);
    console.log(`\n💎 Subscription Plans (${plansSnap.size} documents):`);
    plansSnap.forEach(doc => {
      const data = doc.data();
      console.log(`  - ${doc.id}: ${data.plan_name} ($${data.price})`);
    });
    
    return { success: true };
  } catch (error) {
    console.error('❌ Database check failed:', error);
    return { success: false, error };
  }
}

