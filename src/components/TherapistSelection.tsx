'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { COLLECTIONS, TherapistAI } from '@/types/database';
import { User } from 'firebase/auth';
import { toast } from 'react-hot-toast';

interface TherapistSelectionProps {
  user: User | null;
  onSelectTherapist?: (therapist: TherapistAI) => void;
  currentTherapistId?: string;
}

export default function TherapistSelection({ 
  user, 
  onSelectTherapist,
  currentTherapistId 
}: TherapistSelectionProps) {
  const [therapists, setTherapists] = useState<TherapistAI[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string>(currentTherapistId || 'general-therapist');

  useEffect(() => {
    fetchTherapists();
  }, []);

  const fetchTherapists = async () => {
    try {
      const therapistsRef = collection(db, COLLECTIONS.THERAPIST_AIS);
      const snapshot = await getDocs(therapistsRef);
      const DEFAULTS: Record<string, Partial<TherapistAI>> = {
        'general-therapist': {
          ai_name: 'Dr. Aura',
          specialty: 'General Mental Health',
          default_communication_style: 'warm and conversational',
          personality_traits: ['empathetic', 'patient', 'supportive', 'insightful'],
        },
        'cbt-specialist': {
          ai_name: 'Dr. Cognitive',
          specialty: 'Cognitive Behavioral Therapy',
          default_communication_style: 'solution-focused',
          personality_traits: ['structured', 'analytical', 'encouraging', 'practical'],
        },
        'mindfulness-coach': {
          ai_name: 'Serenity',
          specialty: 'Mindfulness & Meditation',
          default_communication_style: 'slow and soothing',
          personality_traits: ['calm', 'peaceful', 'gentle', 'present'],
        },
        'relationship-counselor': {
          ai_name: 'Dr. Connect',
          specialty: 'Relationships & Communication',
          default_communication_style: 'balanced and thoughtful',
          personality_traits: ['understanding', 'balanced', 'diplomatic', 'wise'],
        },
      };

      const therapistData = snapshot.docs
        .map((doc) => {
          const data = doc.data() as any;
          const defaults = DEFAULTS[doc.id] || {};
          const ai_name =
            data.ai_name || data.name || data.title || defaults.ai_name || 'AI Therapist';
          const specialty =
            data.specialty || data.category || defaults.specialty || 'General Mental Health';

          return {
            ai_id: doc.id,
            ai_name,
            specialty,
            description: data.description || (defaults as any).description || '',
            personality_traits:
              data.personality_traits || defaults.personality_traits || [],
            default_communication_style:
              data.default_communication_style ||
              defaults.default_communication_style ||
              'warm and conversational',
            avatar_url: data.avatar_url || (defaults as any).avatar_url || '',
            is_active: data.is_active !== false,
          } as TherapistAI;
        })
        .filter((t) => t.is_active !== false);

      console.log('Fetched therapists (normalized):', therapistData);
      setTherapists(therapistData);
    } catch (error) {
      console.error('Error fetching therapists:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (therapist: TherapistAI) => {
    setSelectedId(therapist.ai_id);
    if (onSelectTherapist) {
      onSelectTherapist(therapist);
      // Store selection in localStorage for persistence
      localStorage.setItem('selected_therapist', JSON.stringify(therapist));
      toast.success(`${therapist.ai_name} selected! Your therapy sessions will now use this personality.`);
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
        <h2 className="text-2xl font-bold mb-2">Choose Your AI Therapist</h2>
        <p className="text-muted-foreground">
          Select the therapist that best matches your needs
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {therapists.map((therapist, index) => (
          <motion.div
            key={therapist.ai_id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => handleSelect(therapist)}
            className={`
              relative p-6 rounded-xl border-2 cursor-pointer transition-all
              ${selectedId === therapist.ai_id 
                ? 'border-primary bg-primary/5 shadow-lg' 
                : 'border-border hover:border-primary/50 hover:shadow-md'
              }
            `}
          >
            {/* Selection Indicator */}
            {selectedId === therapist.ai_id && (
              <div className="absolute top-4 right-4">
                <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              </div>
            )}

            {/* Avatar */}
            <div className="flex items-start gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                {therapist.ai_name ? therapist.ai_name.charAt(0) : '?'}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold mb-1">{therapist.ai_name || 'Unknown'}</h3>
                <p className="text-sm text-primary font-medium">{therapist.specialty || 'General'}</p>
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-muted-foreground mb-4">
              {therapist.description}
            </p>

            {/* Personality Traits */}
            {therapist.personality_traits && therapist.personality_traits.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {therapist.personality_traits.slice(0, 3).map((trait, i) => (
                  <span 
                    key={i}
                    className="px-2 py-1 text-xs rounded-full bg-primary/10 text-primary"
                  >
                    {trait}
                  </span>
                ))}
              </div>
            )}

            {/* Communication Style */}
            {therapist.default_communication_style && (
              <div className="mt-3 pt-3 border-t border-border/50">
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium">Style:</span> {therapist.default_communication_style}
                </p>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {therapists.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🤖</div>
          <p className="text-lg font-medium mb-2">No AI Therapists Found</p>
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
    </div>
  );
}

