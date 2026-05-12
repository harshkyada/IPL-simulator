'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { User } from '@/types';
import { Trophy } from 'lucide-react';

export default function Leaderboard() {
  const [leaders, setLeaders] = useState<User[]>([]);

  useEffect(() => {
    // Initial fetch
    fetchLeaderboard();

    // Real-time subscription
    const subscription = supabase
      .channel('leaderboard_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'users' },
        () => {
          fetchLeaderboard(); // Refetch on any change to users table
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchLeaderboard = async () => {
    const { data } = await supabase
      .from('users')
      .select('*')
      .order('score', { ascending: false })
      .limit(10);
    
    if (data) setLeaders(data);
  };

  return (
    <div className="bg-slate-900 rounded-xl p-6 shadow-2xl text-white max-w-sm w-full mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Trophy className="text-yellow-400 w-6 h-6" />
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-amber-600">Top Predictors</h2>
      </div>

      <div className="space-y-3">
        {leaders.length === 0 ? (
          <p className="text-slate-400 italic">No scores yet. Be the first!</p>
        ) : (
          leaders.map((user, index) => (
            <div 
              key={user.id}
              className="flex items-center justify-between p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors border border-slate-700/50"
            >
              <div className="flex items-center gap-3">
                <span className={`font-bold w-6 text-center ${index === 0 ? 'text-yellow-400' : index === 1 ? 'text-slate-300' : index === 2 ? 'text-amber-700' : 'text-slate-500'}`}>
                  #{index + 1}
                </span>
                <span className="font-medium text-slate-200">{user.username}</span>
              </div>
              <span className="font-mono text-emerald-400 font-bold">{user.score} pts</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
