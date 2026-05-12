'use client';

import React, { useEffect } from 'react';
import TacticalBoard from '@/components/TacticalBoard';
import Leaderboard from '@/components/Leaderboard';
import { useMatchStore } from '@/store/useMatchStore';
import { Activity, Trophy, Crosshair, Radar } from 'lucide-react';

export default function Home() {
  const { liveState, currentUser, subscribeToLiveMatch, initializeUser } = useMatchStore();
  const [scoreAlert, setScoreAlert] = React.useState<{ points: number, msg: string } | null>(null);

  useEffect(() => {
    // Initialize anonymous user
    initializeUser();
    
    // Start mock engine locally
    fetch('/api/mock-engine').catch(console.error);
    
    // Subscribe to state changes
    const unsubscribe = subscribeToLiveMatch();
    return () => {
      unsubscribe();
    };
  }, [subscribeToLiveMatch, initializeUser]);

  // Trigger Scoring Engine on new ball
  useEffect(() => {
    if (liveState && currentUser) {
      import('@/app/actions/calculateScore').then(({ calculateScore }) => {
        calculateScore(currentUser.id).then((res) => {
          if (res.pointsEarned && res.pointsEarned > 0) {
            setScoreAlert({
              points: res.pointsEarned,
              msg: `+${res.pointsEarned} Points! Great Prediction!`
            });
            setTimeout(() => setScoreAlert(null), 4000);
          }
        });
      });
    }
  }, [liveState?.id, currentUser?.id]);

  return (
    <main className="min-h-screen bg-[#020817] text-slate-200 p-8 relative overflow-hidden font-sans">
      {scoreAlert && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-white px-6 py-3 rounded-full font-bold shadow-[0_0_20px_rgba(16,185,129,0.5)] animate-bounce border border-emerald-400">
          {scoreAlert.msg}
        </div>
      )}
      {/* Ambient background glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-600/10 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <header className="mb-14 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-semibold mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            LIVE MATCH ENGINE ACTIVE
          </div>
          <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight drop-shadow-lg">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
              IPL Tactical 
            </span>
            <span className="text-white"> Simulator</span>
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed">
            Step into the shoes of the captain. Predict fielding placements and bowler types in real-time. Score points by outsmarting the actual match engine!
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Live Match State */}
          <div className="lg:col-span-3 space-y-8">
            <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl p-6 shadow-2xl border border-slate-700/50 hover:border-emerald-500/30 transition-colors">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-red-500/10 rounded-lg">
                  <Activity className="text-red-400 w-5 h-5" />
                </div>
                <h3 className="font-bold text-xl text-slate-100">Live Simulation</h3>
              </div>
              
              {liveState ? (
                <div className="space-y-4">
                  <div className="p-5 bg-slate-800/80 rounded-2xl border border-slate-700/50 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <p className="text-sm text-slate-400 mb-2 flex items-center gap-2"><Radar size={14}/> Current Bowler</p>
                    <p className="text-3xl font-black text-white tracking-wide drop-shadow-md">{liveState.current_bowler}</p>
                  </div>
                  <div className="p-5 bg-slate-800/80 rounded-2xl border border-slate-700/50 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <p className="text-sm text-slate-400 mb-2 flex items-center gap-2"><Crosshair size={14}/> Active Zone</p>
                    <p className="text-3xl font-black text-emerald-400 tracking-wide drop-shadow-md">Zone {liveState.active_zone_1_to_8}</p>
                  </div>
                </div>
              ) : (
                <div className="h-40 flex items-center justify-center border border-dashed border-slate-700 rounded-2xl">
                  <p className="text-slate-500 italic text-sm animate-pulse">Waiting for next ball...</p>
                </div>
              )}
            </div>

            <Leaderboard />
          </div>

          {/* Center Column: Tactical Board */}
          <div className="lg:col-span-6 flex justify-center mt-[-20px]">
            <TacticalBoard />
          </div>

          {/* Right Column: Instructions/Stats */}
          <div className="lg:col-span-3 space-y-8">
             <div className="bg-slate-900/60 backdrop-blur-xl rounded-3xl p-7 shadow-2xl border border-slate-700/50">
              <h3 className="font-bold text-xl text-white mb-6 flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <Trophy className="text-emerald-400 w-5 h-5" />
                </div>
                How to Play
              </h3>
              <div className="space-y-5">
                {[
                  "Click zones to deploy fielders (Max 11).",
                  "Right-click a zone to remove a fielder.",
                  "Lock in your tactical prediction.",
                  "Engine simulates a ball every 20s.",
                  "Earn 50 pts for correct zone, 20 pts for correct bowler."
                ].map((step, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-slate-800 border border-emerald-500/30 text-emerald-400 flex items-center justify-center text-xs font-bold mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-sm text-slate-300 leading-relaxed">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}
