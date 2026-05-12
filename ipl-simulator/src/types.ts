export type User = {
  id: string;
  created_at: string;
  username: string;
  score: number;
};

export type LiveMatchState = {
  id: string;
  updated_at: string;
  current_bowler: string;
  active_zone_1_to_8: number;
};

export type UserPrediction = {
  id: string;
  created_at: string;
  user_id: string;
  predicted_zones: number[];
  predicted_bowler?: string;
};

export type Database = {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: Omit<User, 'id' | 'created_at'>;
        Update: Partial<Omit<User, 'id' | 'created_at'>>;
      };
      live_match_state: {
        Row: LiveMatchState;
        Insert: Omit<LiveMatchState, 'id' | 'updated_at'>;
        Update: Partial<Omit<LiveMatchState, 'id' | 'updated_at'>>;
      };
      user_predictions: {
        Row: UserPrediction;
        Insert: Omit<UserPrediction, 'id' | 'created_at'>;
        Update: Partial<Omit<UserPrediction, 'id' | 'created_at'>>;
      };
    };
  };
};
