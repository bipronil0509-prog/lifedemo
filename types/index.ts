// types/index.ts

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type UrgencyLevel = 'critical' | 'urgent' | 'planned';
export type RequestStatus = 'pending' | 'live' | 'fulfilled' | 'rejected';
export type UserRole = 'donor' | 'requester' | 'verifier' | 'moderator';
export type NotifChannel = 'push' | 'sms' | 'email' | 'whatsapp';

export interface DonationRequest {
  id: string;
  requester_id: string;
  blood_group: BloodGroup;
  urgency_level: UrgencyLevel;
  status: RequestStatus;
  lat: number;
  lng: number;
  hospital_name: string;
  hospital_address?: string;
  doc_url?: string;
  gate1_passed: boolean;
  gate2_passed: boolean;
  gate3_passed: boolean;
  radius_km: number;
  units_needed: number;
  needed_by: string; // ISO timestamp
  created_at: string;
  fulfilled_at?: string;
}

export interface Donor {
  id: string;
  full_name: string;
  blood_group: BloodGroup;
  is_donor_active: boolean;
  last_donated_at?: string;
  total_donations: number;
  badges: string[];
}

export interface Pledge {
  id: string;
  donor_id: string;
  request_id: string;
  status: 'pledged' | 'en_route' | 'completed' | 'cancelled';
  eta_minutes: number;
  created_at: string;
}

export interface AIFlag {
  id: string;
  request_id: string;
  risk_score: number; // 0–100
  red_flags: string[];
  decision: 'pass' | 'review' | 'reject';
  reviewed_by_mod: boolean;
  reviewer_id?: string;
  created_at: string;
}

export interface PulsePayload {
  requestId: string;
  bloodGroup: BloodGroup;
  urgencyLevel: UrgencyLevel;
  lat: number;
  lng: number;
}

export interface ChatMessage {
  id: string;
  request_id: string;
  sender_id: string;
  sender_name?: string;
  content: string;
  flagged_by_ai: boolean;
  created_at: string;
}
