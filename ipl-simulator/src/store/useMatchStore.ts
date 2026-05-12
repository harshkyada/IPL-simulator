import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { LiveMatchState, User } from '../types';

interface MatchStore {
  liveState: LiveMatchState | null;
  currentUser: User | null;
  setLiveState: (state: LiveMatchState | null) => void;
  subscribeToLiveMatch: () => void;
  initializeUser: () => Promise<void>;
}

export const useMatchStore = create<MatchStore>((set, get) => ({
  liveState: null,
  currentUser: null,
  setLiveState: (state) => set({ liveState: state }),
  
  initializeUser: async () => {
    // Check local storage for an existing user ID
    const savedUserId = typeof window !== 'undefined' ? localStorage.getItem('ipl_simulator_user_id') : null;
    
    if (savedUserId) {
      // Fetch user from DB
      const { data } = await supabase.from('users').select('*').eq('id', savedUserId).single();
      if (data) {
        set({ currentUser: data });
        return;
      }
    }
    
    // Create new anonymous user
    const randomNum = Math.floor(Math.random() * 9000) + 1000;
    const username = `Fan_${randomNum}`;
    
    const { data: newUser, error } = await supabase
      .from('users')
      .insert({ username })
      .select('*')
      .single();
      
    if (newUser) {
      if (typeof window !== 'undefined') localStorage.setItem('ipl_simulator_user_id', newUser.id);
      set({ currentUser: newUser });
    } else {
      console.error("Failed to create user", error);
    }
  },

  subscribeToLiveMatch: () => {
    // Initial fetch
    supabase
      .from('live_match_state')
      .select('*')
      .limit(1)
      .then(({ data }) => {
        if (data && data.length > 0) {
          set({ liveState: data[0] });
        }
      });

    // Real-time subscription
    const subscription = supabase
      .channel('live_match_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'live_match_state' },
        (payload) => {
          set({ liveState: payload.new as LiveMatchState });
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  },
}));
