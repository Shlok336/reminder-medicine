import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      medicines: {
        Row: {
          id: string;
          name: string;
          dosage: string;
          type: string;
          times: string[];
          frequency: string;
          notes: string | null;
          color: string;
          start_date: string;
          end_date: string | null;
          active: boolean;
          user_id: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['medicines']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['medicines']['Insert']>;
      };
      reminder_logs: {
        Row: {
          id: string;
          medicine_id: string;
          scheduled_date: string;
          scheduled_time: string;
          completed: boolean;
          completed_at: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['reminder_logs']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['reminder_logs']['Insert']>;
      };
    };
  };
};
