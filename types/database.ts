export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          ring_model: string;
          ring_number: string;
          tier: string;
          created_at: string;
        };
        Insert: {
          id: string;
          name?: string;
          ring_model?: string;
          ring_number?: string;
          tier?: string;
          created_at?: string;
        };
        Update: {
          name?: string;
          ring_model?: string;
          ring_number?: string;
          tier?: string;
        };
      };
      journal_entries: {
        Row: {
          id: string;
          user_id: string;
          state_id: string;
          state_name: string;
          state_word: string;
          state_color: string;
          text: string;
          tags: string[];
          time: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          state_id: string;
          state_name: string;
          state_word: string;
          state_color: string;
          text: string;
          tags?: string[];
          time: string;
          created_at?: string;
        };
        Update: {
          text?: string;
          tags?: string[];
        };
      };
      settings: {
        Row: {
          user_id: string;
          led_intensity: string;
          notifications_enabled: boolean;
          privacy_mode: boolean;
          active_swatch_idx: number;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          led_intensity?: string;
          notifications_enabled?: boolean;
          privacy_mode?: boolean;
          active_swatch_idx?: number;
          updated_at?: string;
        };
        Update: {
          led_intensity?: string;
          notifications_enabled?: boolean;
          privacy_mode?: boolean;
          active_swatch_idx?: number;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
