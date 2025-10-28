'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User as FirebaseUser } from 'firebase/auth';
import { doc, updateDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { toast } from 'react-hot-toast';
import { COLLECTIONS, SubscriptionPlan } from '@/types/database';
import { SubscriptionTier } from '@/types';

interface EnhancedSubscriptionPlansProps {
  userId: string;
  currentTier: SubscriptionTier | string;
  onSubscriptionUpdate?: () => void;
}

export default function EnhancedSubscriptionPlans({ 
  userId, 
  currentTier, 
  onSubscriptionUpdate 
}: EnhancedSubscriptionPlansProps) {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const plansRef = collection(db, COLLECTIONS.SUBSCRIPTION_PLANS);
      const plansSnapshot = await getDocs(plansRef);
      
      const plansData = plansSnapshot.docs.map(doc => ({
        plan_id: doc.id,
        ...doc.data()
      })) as SubscriptionPlan[];
      
      console.log('Fetched subscription plans:', plansData);
      
      // Sort by price
      plansData.sort((a, b) => a.price - b.price);
      setPlans(plansData);
    } catch (error) {
      console.error('Error fetching plans:', error);
      toast.error('Failed to load subscription plans');
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (planId: string, plan: SubscriptionPlan) => {
    if (planId === currentTier) {
      toast('You are already on this plan', { icon: 'ℹ️' });
      return;
    }

    setIsUpdating(true);
    try {
      const userRef = doc(db, 'users', userId);
      const newRenewalDate = new Date();
      newRenewalDate.setMonth(newRenewalDate.getMonth() + 1);

      await updateDoc(userRef, {
        'subscription.tier': planId,
        'subscription.sessions_limit': plan.number_of_sessions,
        'subscription.session_duration_limit': plan.session_duration_minutes,
        'subscription.sessions_used': 0,
        'subscription.renewal_date': newRenewalDate,
        'subscription.updated_at': new Date(),
        'subscription.status': 'active',
      });

      toast.success(`Successfully upgraded to ${plan.plan_name} plan!`);
      
      if (onSubscriptionUpdate) {
        onSubscriptionUpdate();
      }
    } catch (error) {
      console.error('Error upgrading subscription:', error);
      toast.error('Failed to upgrade subscription');
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">Choose Your Plan</h2>
        <p className="text-muted-foreground">
          Select the perfect plan for your mental wellness journey
        </p>
      </div>

      {plans.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">💎</div>
          <p className="text-lg font-medium mb-2">No Subscription Plans Found</p>
          <p className="text-sm text-muted-foreground mb-4">
            The database is being initialized. Please refresh the page in a moment.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
          >
            Refresh Page
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan, index) => {
          const isCurrentPlan = plan.plan_id === currentTier;
          const isRecommended = plan.plan_id === 'plus';

          return (
            <motion.div
              key={plan.plan_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`
                relative rounded-2xl border-2 p-6 transition-all
                ${isCurrentPlan 
                  ? 'border-primary bg-primary/5 shadow-lg' 
                  : 'border-border hover:border-primary/50 hover:shadow-md'
                }
                ${isRecommended ? 'md:-mt-4 md:mb-4' : ''}
              `}
            >
              {/* Recommended Badge */}
              {isRecommended && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="px-4 py-1 rounded-full bg-gradient-to-r from-primary to-secondary text-white text-sm font-semibold shadow-lg">
                    ⭐ Recommended
                  </div>
                </div>
              )}

              {/* Current Plan Badge */}
              {isCurrentPlan && (
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1 rounded-full bg-primary text-white text-xs font-semibold">
                    Current Plan
                  </span>
                </div>
              )}

              {/* Plan Header */}
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold mb-2">{plan.plan_name}</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold">${plan.price}</span>
                  {plan.price > 0 && <span className="text-muted-foreground">/month</span>}
                </div>
              </div>

              {/* Plan Features */}
              <div className="space-y-3 mb-6">
                <div className="flex items-center gap-2 text-sm">
                  <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span><strong>{plan.number_of_sessions}</strong> sessions per month</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span><strong>{plan.session_duration_minutes} minutes</strong> per session</span>
                </div>
                {plan.features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span>{feature}</span>
                  </div>
                ))}
                {plan.therapist_customization_access && (
                  <div className="flex items-center gap-2 text-sm">
                    <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="font-medium text-primary">Therapist customization</span>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleUpgrade(plan.plan_id, plan)}
                disabled={isCurrentPlan || isUpdating}
                className={`
                  w-full py-3 rounded-lg font-semibold transition-all
                  ${isCurrentPlan
                    ? 'bg-muted text-muted-foreground cursor-not-allowed'
                    : isRecommended
                    ? 'bg-gradient-to-r from-primary to-secondary text-white hover:opacity-90 shadow-md'
                    : 'bg-primary text-white hover:bg-primary/90'
                  }
                  disabled:opacity-50 disabled:cursor-not-allowed
                `}
              >
                {isUpdating ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processing...
                  </span>
                ) : isCurrentPlan ? (
                  'Current Plan'
                ) : (
                  `Upgrade to ${plan.plan_name}`
                )}
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Additional Info */}
      <div className="mt-8 p-6 bg-card rounded-lg border border-border">
        <div className="flex items-start gap-3">
          <svg className="w-6 h-6 text-primary flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h4 className="font-semibold mb-2">Plan Benefits</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• All plans include AI-powered therapy sessions</li>
              <li>• Upgrade or downgrade anytime</li>
              <li>• Cancel anytime, no commitments</li>
              <li>• Secure and private conversations</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

