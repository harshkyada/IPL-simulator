import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

let intervalId: NodeJS.Timeout | null = null;

const BOWLERS = ['Fast', 'Spin', 'Medium', 'Swing'];

function startEngine() {
  if (intervalId) return;

  console.log('Starting mock engine...');
  intervalId = setInterval(async () => {
    const randomZone = Math.floor(Math.random() * 8) + 1;
    const randomBowler = BOWLERS[Math.floor(Math.random() * BOWLERS.length)];

    console.log(`[Mock Engine] Ball delivered. Zone: ${randomZone}, Bowler: ${randomBowler}`);

    // Update the single live match state row
    // Assuming ID '11111111-1111-1111-1111-111111111111' or just delete all and insert 1
    
    // For simplicity, just get the first row and update it, or insert if none
    const { data: existing } = await supabase.from('live_match_state').select('id').limit(1);

    if (existing && existing.length > 0) {
      await supabase
        .from('live_match_state')
        .update({
          current_bowler: randomBowler,
          active_zone_1_to_8: randomZone,
          updated_at: new Date().toISOString(),
        })
        .eq('id', existing[0].id);
    } else {
      await supabase.from('live_match_state').insert({
        current_bowler: randomBowler,
        active_zone_1_to_8: randomZone,
      });
    }

    // Call the calculateScore server action logic here conceptually,
    // but the task asks to write a server action `calculateScore.ts`
    // which presumably the user prediction triggers or is triggered by a db webhook.
    // For local mock, we can just trigger it here.
    try {
      await fetch('http://localhost:3000/api/score', { method: 'POST' });
    } catch(e) {
      // Ignore if scoring engine is not up yet
    }
    
  }, 20000);
}

export async function GET() {
  if (!intervalId) {
    startEngine();
    return NextResponse.json({ status: 'Engine started' });
  }
  return NextResponse.json({ status: 'Engine already running' });
}

export async function DELETE() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
    return NextResponse.json({ status: 'Engine stopped' });
  }
  return NextResponse.json({ status: 'Engine not running' });
}
