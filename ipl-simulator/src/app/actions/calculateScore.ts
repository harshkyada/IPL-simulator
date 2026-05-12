'use server';

import { supabase } from '@/lib/supabase';

// This would typically be called when the mock engine generates a new ball
export async function calculateScore(userId: string) {
  // 1. Get current live match state
  const { data: liveState } = await supabase
    .from('live_match_state')
    .select('*')
    .limit(1)
    .single();

  if (!liveState) return { message: 'No live match state found' };

  // 2. Get user prediction
  const { data: prediction } = await supabase
    .from('user_predictions')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (!prediction) return { message: 'No prediction found for user' };

  let pointsEarned = 0;

  // 3. Calculate points
  if (prediction.predicted_zones.includes(liveState.active_zone_1_to_8)) {
    pointsEarned += 50;
  }

  if (prediction.predicted_bowler && prediction.predicted_bowler === liveState.current_bowler) {
    pointsEarned += 20;
  }

  // 4. Update user score
  if (pointsEarned > 0) {
    const { data: user } = await supabase
      .from('users')
      .select('score')
      .eq('id', userId)
      .single();
    
    if (user) {
      await supabase
        .from('users')
        .update({ score: user.score + pointsEarned })
        .eq('id', userId);
    }
  }

  return { pointsEarned, totalScoreUpdated: true };
}
