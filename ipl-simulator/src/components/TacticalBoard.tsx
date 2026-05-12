'use client';

import React, { useState } from 'react';
import { ShieldCheck, Minus, Plus, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useMatchStore } from '@/store/useMatchStore';

const BOWLERS = ['Fast', 'Spin', 'Medium', 'Swing'];

export default function TacticalBoard() {
  const { currentUser } = useMatchStore();
  const [fielders, setFielders] = useState<Record<number, number>>({
    1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0
  });
  const [predictedBowler, setPredictedBowler] = useState<string | null>(null);
  const [isLocking, setIsLocking] = useState(false);

  const totalFielders = Object.values(fielders).reduce((a, b) => a + b, 0);

  const handleZoneClick = (e: React.MouseEvent, zoneId: number) => {
    e.preventDefault();
    if (e.type === 'contextmenu') {
      if (fielders[zoneId] > 0) {
        setFielders(prev => ({ ...prev, [zoneId]: prev[zoneId] - 1 }));
      }
      return;
    }

    if (totalFielders >= 11) {
      return;
    }
    setFielders(prev => ({ ...prev, [zoneId]: prev[zoneId] + 1 }));
  };

  const handleLockPrediction = async () => {
    if (!currentUser) {
      alert("Please wait for your profile to load!");
      return;
    }
    if (totalFielders !== 11 || !predictedBowler) return;

    setIsLocking(true);
    const predictedZones = Object.entries(fielders)
      .filter(([_, count]) => count > 0)
      .map(([zoneId, _]) => parseInt(zoneId));
    
    // Upsert prediction into Supabase
    const { error } = await supabase
      .from('user_predictions')
      .upsert({
        user_id: currentUser.id,
        predicted_zones: predictedZones,
        predicted_bowler: predictedBowler
      }, { onConflict: 'user_id' });

    setIsLocking(false);

    if (error) {
      console.error(error);
      alert("Failed to lock prediction.");
    } else {
      alert("Prediction Locked successfully! Waiting for next ball...");
    }
  };

  const createPieSlice = (index: number, total: number) => {
    const cx = 200, cy = 200, r = 180;
    const startAngle = (index * 360) / total - 90;
    const endAngle = ((index + 1) * 360) / total - 90;

    const startX = cx + r * Math.cos((startAngle * Math.PI) / 180);
    const startY = cy + r * Math.sin((startAngle * Math.PI) / 180);
    const endX = cx + r * Math.cos((endAngle * Math.PI) / 180);
    const endY = cy + r * Math.sin((endAngle * Math.PI) / 180);

    const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;
    return `M ${cx} ${cy} L ${startX} ${startY} A ${r} ${r} 0 ${largeArcFlag} 1 ${endX} ${endY} Z`;
  };

  return (
    <div className="flex flex-col items-center p-8 bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 rounded-3xl shadow-[0_0_40px_rgba(0,0,0,0.5)] text-white w-full max-w-xl mx-auto transition-all duration-500 hover:shadow-[0_0_60px_rgba(16,185,129,0.1)]">
      <div className="flex items-center gap-3 mb-2">
        <ShieldCheck className="text-emerald-400 w-8 h-8" />
        <h2 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
          Tactical Board
        </h2>
      </div>
      {currentUser && <p className="text-sm text-slate-400 mb-4 font-mono">Playing as: {currentUser.username}</p>}
      
      <div className="mb-4 flex items-center justify-between w-full px-4 py-2 bg-slate-800/80 rounded-full border border-slate-700">
        <span className="text-slate-400 text-sm font-medium">Fielders Deployed</span>
        <div className="flex items-center gap-2">
          <div className="h-2 w-24 bg-slate-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-300"
              style={{ width: `${(totalFielders / 11) * 100}%` }}
            />
          </div>
          <span className={`font-mono font-bold ${totalFielders === 11 ? 'text-emerald-400' : 'text-slate-300'}`}>
            {totalFielders} / 11
          </span>
        </div>
      </div>
      
      <p className="text-xs text-slate-500 mb-6 flex gap-4">
        <span className="flex items-center gap-1"><Plus size={12}/> Left Click: Add</span>
        <span className="flex items-center gap-1"><Minus size={12}/> Right Click: Remove</span>
      </p>

      <div className="relative w-full aspect-square max-w-[400px]">
        <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-[0_0_20px_rgba(16,185,129,0.2)]">
          <circle cx="200" cy="200" r="195" fill="none" stroke="#059669" strokeWidth="2" strokeDasharray="4 4" className="animate-[spin_60s_linear_infinite]" />
          <circle cx="200" cy="200" r="190" fill="#0f3d2e" stroke="#064e3b" strokeWidth="4" />
          <rect x="175" y="140" width="50" height="120" fill="#d4a373" rx="8" className="drop-shadow-lg" />
          <line x1="175" y1="155" x2="225" y2="155" stroke="#fff" strokeWidth="2" opacity="0.8" />
          <line x1="175" y1="245" x2="225" y2="245" stroke="#fff" strokeWidth="2" opacity="0.8" />

          {[1, 2, 3, 4, 5, 6, 7, 8].map((zone, idx) => {
            const isActive = fielders[zone] > 0;
            return (
              <g 
                key={zone} 
                onClick={(e) => handleZoneClick(e, zone)} 
                onContextMenu={(e) => handleZoneClick(e, zone)}
                className="cursor-pointer group"
              >
                <path
                  d={createPieSlice(idx, 8)}
                  fill={isActive ? 'rgba(16, 185, 129, 0.2)' : 'transparent'}
                  stroke="rgba(255,255,255,0.15)"
                  strokeWidth="2"
                  className="hover:fill-emerald-500/30 transition-all duration-300"
                />
                {isActive && (
                   <circle 
                     cx={200 + 130 * Math.cos((((idx + 0.5) * 360 / 8 - 90) * Math.PI) / 180)}
                     cy={200 + 130 * Math.sin((((idx + 0.5) * 360 / 8 - 90) * Math.PI) / 180)}
                     r="16"
                     fill="#059669"
                     className="animate-pulse"
                   />
                )}
                <text
                  x={200 + 130 * Math.cos((((idx + 0.5) * 360 / 8 - 90) * Math.PI) / 180)}
                  y={200 + 130 * Math.sin((((idx + 0.5) * 360 / 8 - 90) * Math.PI) / 180)}
                  fill="white"
                  textAnchor="middle"
                  alignmentBaseline="middle"
                  className={`text-sm font-bold transition-all duration-300 ${isActive ? 'opacity-100 scale-110 drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]' : 'opacity-40 group-hover:opacity-80'}`}
                >
                  {isActive ? fielders[zone] : `Z${zone}`}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="w-full mt-6">
        <p className="text-sm font-bold mb-3 text-slate-300">Predict Bowler Type:</p>
        <div className="grid grid-cols-4 gap-2">
          {BOWLERS.map((bowler) => (
            <button
              key={bowler}
              onClick={() => setPredictedBowler(bowler)}
              className={`py-2 rounded-lg text-sm font-semibold transition-all ${
                predictedBowler === bowler 
                  ? 'bg-blue-500 text-white shadow-[0_0_15px_rgba(59,130,246,0.5)] border border-blue-400' 
                  : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'
              }`}
            >
              {bowler}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={handleLockPrediction}
        disabled={totalFielders !== 11 || !predictedBowler || isLocking}
        className={`mt-8 px-10 py-4 rounded-2xl font-black text-xl tracking-wide transition-all duration-300 w-full flex items-center justify-center gap-2 ${
          totalFielders === 11 && predictedBowler && !isLocking
            ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 shadow-[0_0_30px_rgba(16,185,129,0.4)] text-white hover:scale-[1.02] active:scale-[0.98]'
            : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
        }`}
        id="lock-prediction-button"
      >
        {isLocking ? <Loader2 className="animate-spin" /> : null}
        {totalFielders === 11 && predictedBowler ? 'LOCK PREDICTION' : 'COMPLETE PREDICTION'}
      </button>
    </div>
  );
}
