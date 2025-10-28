'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { COLLECTIONS, MentalHealthResource } from '@/types/database';

const CATEGORIES = [
  { id: 'all', name: 'All', icon: '🌟' },
  { id: 'anxiety', name: 'Anxiety', icon: '😰' },
  { id: 'depression', name: 'Depression', icon: '💙' },
  { id: 'stress', name: 'Stress', icon: '😤' },
  { id: 'mindfulness', name: 'Mindfulness', icon: '🧘' },
  { id: 'sleep', name: 'Sleep', icon: '😴' },
  { id: 'cbt', name: 'CBT', icon: '🧠' },
  { id: 'crisis', name: 'Crisis', icon: '🆘' },
];

const TYPE_ICONS = {
  article: '📄',
  video: '🎥',
  podcast: '🎧',
  exercise: '💪',
  hotline: '📞',
  other: '📌',
};

export default function ResourcesLibrary() {
  const [resources, setResources] = useState<MentalHealthResource[]>([]);
  const [filteredResources, setFilteredResources] = useState<MentalHealthResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchResources();
  }, []);

  useEffect(() => {
    filterResources();
  }, [resources, selectedCategory, searchQuery]);

  const fetchResources = async () => {
    try {
      const resourcesRef = collection(db, COLLECTIONS.MENTAL_HEALTH_RESOURCES);
      const snapshot = await getDocs(resourcesRef);
      
      const resourceData = snapshot.docs.map(doc => ({
        resource_id: doc.id,
        ...doc.data()
      })).filter(r => r.is_active !== false) as MentalHealthResource[];
      
      console.log('Fetched resources:', resourceData);
      setResources(resourceData);
    } catch (error) {
      console.error('Error fetching resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterResources = () => {
    let filtered = resources;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(r => 
        r.category === selectedCategory || 
        r.tags?.includes(selectedCategory)
      );
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(r =>
        r.title.toLowerCase().includes(query) ||
        r.description?.toLowerCase().includes(query) ||
        r.tags?.some(tag => tag.toLowerCase().includes(query))
      );
    }

    setFilteredResources(filtered);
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
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Mental Health Resources</h2>
        <p className="text-muted-foreground">
          Curated resources to support your wellness journey
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search resources..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-3 pl-12 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <svg
          className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`
              px-4 py-2 rounded-full text-sm font-medium transition-all
              ${selectedCategory === category.id
                ? 'bg-primary text-white shadow-md'
                : 'bg-card hover:bg-primary/10 text-foreground border border-border'
              }
            `}
          >
            <span className="mr-2">{category.icon}</span>
            {category.name}
          </button>
        ))}
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredResources.map((resource, index) => (
          <motion.a
            key={resource.resource_id}
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="group relative p-5 rounded-xl border border-border hover:border-primary hover:shadow-lg transition-all bg-card"
          >
            {/* Type Badge */}
            <div className="absolute top-3 right-3 text-2xl">
              {TYPE_ICONS[resource.type] || TYPE_ICONS.other}
            </div>

            {/* Title */}
            <h3 className="text-lg font-semibold mb-2 pr-8 group-hover:text-primary transition-colors">
              {resource.title}
            </h3>

            {/* Description */}
            {resource.description && (
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                {resource.description}
              </p>
            )}

            {/* Meta Info */}
            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mb-3">
              <span className="px-2 py-1 rounded-full bg-primary/10 text-primary">
                {resource.type}
              </span>
              {resource.duration_minutes && (
                <span className="px-2 py-1 rounded-full bg-secondary/10 text-secondary">
                  {resource.duration_minutes} min
                </span>
              )}
              {resource.difficulty_level && (
                <span className="px-2 py-1 rounded-full bg-accent/10 text-accent capitalize">
                  {resource.difficulty_level}
                </span>
              )}
            </div>

            {/* Tags */}
            {resource.tags && resource.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {resource.tags.slice(0, 3).map((tag, i) => (
                  <span
                    key={i}
                    className="text-xs px-2 py-0.5 rounded bg-muted text-muted-foreground"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* External Link Icon */}
            <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
              <svg
                className="w-4 h-4 text-primary"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                />
              </svg>
            </div>
          </motion.a>
        ))}
      </div>

      {/* Empty State */}
      {filteredResources.length === 0 && !loading && resources.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📚</div>
          <p className="text-lg font-medium mb-2">No Resources Found</p>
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
      
      {filteredResources.length === 0 && !loading && resources.length > 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">🔍</div>
          <p className="text-lg font-medium mb-2">No resources found</p>
          <p className="text-sm text-muted-foreground">
            Try adjusting your filters or search query
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="pt-6 border-t border-border">
        <div className="flex items-center justify-center gap-8 text-sm text-muted-foreground">
          <div>
            <span className="font-semibold text-foreground">{resources.length}</span> total resources
          </div>
          <div>
            <span className="font-semibold text-foreground">{filteredResources.length}</span> showing
          </div>
        </div>
      </div>
    </div>
  );
}

