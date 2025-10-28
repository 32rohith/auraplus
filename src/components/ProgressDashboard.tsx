'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface ProgressDashboardProps {
  sessions: any[];
  user: any;
}

export default function ProgressDashboard({ sessions, user }: ProgressDashboardProps) {
  // Calculate statistics
  const totalSessions = sessions.length;
  const totalMinutes = sessions.reduce((sum, s) => sum + (s.duration_minutes || 0), 0);
  const averageSessionLength = totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0;

  // Recent sessions (last 7 days)
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const recentSessions = sessions.filter(s => {
    const sessionDate = s.date instanceof Date ? s.date : new Date(s.date);
    return sessionDate >= sevenDaysAgo;
  });

  // Extract common themes from sessions
  const extractThemes = () => {
    const themes: { [key: string]: number } = {};
    sessions.forEach(session => {
      if (session.feelings && Array.isArray(session.feelings)) {
        session.feelings.forEach((feeling: string) => {
          themes[feeling] = (themes[feeling] || 0) + 1;
        });
      }
    });
    return Object.entries(themes)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([theme, count]) => ({ theme, count }));
  };

  const topThemes = extractThemes();

  const stats = [
    {
      label: 'Total Sessions',
      value: totalSessions,
      icon: '💬',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      label: 'Total Minutes',
      value: totalMinutes,
      icon: '⏱️',
      color: 'from-purple-500 to-pink-500',
    },
    {
      label: 'Avg. Session',
      value: `${averageSessionLength}m`,
      icon: '📊',
      color: 'from-green-500 to-emerald-500',
    },
    {
      label: 'This Week',
      value: recentSessions.length,
      icon: '🗓️',
      color: 'from-orange-500 to-red-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Your Progress</h2>
        <p className="text-muted-foreground">
          Track your therapy journey and see your growth
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="relative overflow-hidden rounded-xl bg-card border border-border p-6"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-5`} />
            <div className="relative">
              <div className="text-3xl mb-2">{stat.icon}</div>
              <div className="text-3xl font-bold mb-1">{stat.value}</div>
              <div className="text-sm text-muted-foreground">{stat.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Progress Chart */}
      {totalSessions > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card rounded-xl border border-border p-6"
        >
          <h3 className="text-lg font-semibold mb-4">Session History</h3>
          <div className="space-y-3">
            {sessions.slice(0, 5).map((session, index) => {
              const sessionDate = session.date instanceof Date 
                ? session.date 
                : new Date(session.date);
              
              return (
                <div key={session.id || index} className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-16 text-sm text-muted-foreground">
                    {sessionDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                  <div className="flex-1">
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-primary to-secondary rounded-full"
                        style={{ 
                          width: `${Math.min((session.duration_minutes / 30) * 100, 100)}%` 
                        }}
                      />
                    </div>
                  </div>
                  <div className="flex-shrink-0 w-16 text-sm font-medium text-right">
                    {session.duration_minutes}m
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Key Themes */}
      {topThemes.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-card rounded-xl border border-border p-6"
        >
          <h3 className="text-lg font-semibold mb-4">Common Themes</h3>
          <div className="flex flex-wrap gap-3">
            {topThemes.map((theme, index) => (
              <div
                key={index}
                className="px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20"
              >
                <span className="font-medium">{theme.theme}</span>
                <span className="ml-2 text-sm opacity-70">({theme.count})</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-xl border border-primary/20 p-6"
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 text-3xl">💡</div>
          <div>
            <h3 className="text-lg font-semibold mb-2">Insights</h3>
            {totalSessions === 0 ? (
              <p className="text-muted-foreground">
                Start your first therapy session to begin tracking your progress!
              </p>
            ) : totalSessions < 5 ? (
              <p className="text-muted-foreground">
                Great start! Continue with regular sessions to see meaningful patterns in your progress.
              </p>
            ) : recentSessions.length === 0 ? (
              <p className="text-muted-foreground">
                We haven't seen you in a while. Regular sessions can help maintain your progress.
              </p>
            ) : (
              <p className="text-muted-foreground">
                Excellent consistency! You've completed {recentSessions.length} session{recentSessions.length > 1 ? 's' : ''} this week. 
                Keep up the great work on your mental wellness journey! 🌟
              </p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Empty State */}
      {totalSessions === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12"
        >
          <div className="text-6xl mb-4">📈</div>
          <h3 className="text-xl font-semibold mb-2">Start Your Journey</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            Begin your first therapy session to start tracking your mental wellness progress.
            Your journey to better mental health starts here!
          </p>
        </motion.div>
      )}
    </div>
  );
}

