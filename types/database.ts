// types/database.ts
import { DonationRequest, Donor, Pledge, AIFlag } from './index';

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          phone_number: string;
          aadhaar_ref: string | null;
          full_name: string;
          blood_group: string;
          role: string;
          lat: number | null;
          lng: number | null;
          is_verified: boolean;
          is_donor_active: boolean;
          last_donated_at: string | null;
          fcm_token: string | null;
          total_donations: number;
          badges: string[];
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['users']['Row']>;
      };
      donation_requests: {
        Row: DonationRequest;
        Insert: Omit<DonationRequest, 'id' | 'created_at'>;
        Update: Partial<DonationRequest>;
      };
      pledges: {
        Row: Pledge;
        Insert: Omit<Pledge, 'id' | 'created_at'>;
        Update: Partial<Pledge>;
      };
      ai_flags: {
        Row: AIFlag;
        Insert: Omit<AIFlag, 'id' | 'created_at'>;
        Update: Partial<AIFlag>;
      };
    };
  };
}
