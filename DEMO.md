# LifeLink Demo Scenario & Setup Guide (HackSphere 2025)

This document outlines the step-by-step **3-Minute Pitch Demo Flow** for LifeLink, complete with mock payloads, local coordinates around **Techno International New Town (TINT), Kolkata**, and the complete SQL schema to bootstrap your Supabase database.

---

## 1. Demo Location Mapping (New Town, Kolkata)

To make the hyper-local **Emergency Pulse** radius query look stunning and realistic on stage, we use actual coordinates surrounding the HackSphere venue.

| Node | Name / Role | Coordinates (Lat, Lng) | Distance to Target | Status / Group |
|---|---|---|---|---|
| **Center** | **Tata Medical Center** (Target Hospital) | `22.5802, 88.4812` | *0.0 km* | Destination |
| **Donor A** | **Bipradip (Universal Donor)** | `22.5835, 88.4891` | *0.8 km* | `O-`, Active (Lightning Badge) |
| **Donor B** | **Rahul (Exact Match)** | `22.5765, 88.4715` | *1.1 km* | `AB+`, Active (First Responder) |
| **Donor C** | **Sneha (Outside Radius)** | `22.6120, 88.4410` | *5.8 km* | `AB+`, 90-day cooldown (Inactive) |
| **Suspect** | **Fake Requester (Trafficking Node)** | `22.8520, 88.3510` | *35 km* | Triggering Gate-3 Flag |

---

## 2. Step-by-Step MVP Demo Flow (3-Minute Script)

```mermaid
graph TD
    A[Start Demo: Requester Login] --> B[Gate 1: Aadhaar OTP verification]
    B --> C[Gate 2: Upload Doc to Cloudinary + Claude Vision]
    C --> D[Gate 3: Claude API Anti-Trafficking Risk Scoring]
    D -->|Pass| E[Emergency Pulse Fired!]
    D -->|Review| F[Moderator Queue Review]
    E --> G[Donor Pledges via Live Tracker]
```

### Step 1: Requester Authentication (Gate 1)
* **Action**: Requester signs in and undergoes the mock Aadhaar OTP flow.
* **Mock Payload (`POST /api/auth/otp-verify`)**:
  ```json
  {
    "phone": "+919876543210",
    "otp": "123456",
    "aadhaar_no": "1234-5678-9012"
  }
  ```
* **Expected Response**:
  ```json
  {
    "status": "success",
    "session": {
      "user_id": "req_884812_tint",
      "full_name": "Siddharth Sen",
      "aadhaar_ref": "SHA256_HASH_AADHAAR_MOCK",
      "gate1_passed": true
    }
  }
  ```

### Step 2: Request Submission & Document Scan (Gate 2)
* **Action**: Siddharth uploads a hospital admission certificate showing an urgent need for `AB+` blood at Tata Medical Center.
* **Claude Vision Prompt (`POST /api/verify/document`)**:
  ```json
  {
    "doc_url": "https://res.cloudinary.com/lifelink/image/upload/v1234567/sample_prescription.jpg",
    "blood_group": "AB+"
  }
  ```
* **Mock Vision Analysis Outcome**:
  ```json
  {
    "is_authentic_document": true,
    "extracted_blood_group": "AB+",
    "hospital_detected": "Tata Medical Center",
    "gate2_passed": true
  }
  ```

### Step 3: Anti-Trafficking Scoring (Gate 3)
* **Action**: Claude evaluates the context against identity farming and geographical distance anomalies.
* **Claude Sonnet API Prompt Structure**:
  ```javascript
  const scoringPrompt = {
    requester: "+919876543210 (Kolkata)",
    request: { bloodGroup: "AB+", units: 2, urgency: "critical" },
    active_requests_count: 0,
    distance_to_hospital_km: 0.1
  };
  ```
* **Outcome (Pass)**:
  ```json
  {
    "score": 12,
    "flags": [],
    "decision": "pass",
    "gate3_passed": true
  }
  ```
  *(Request goes live instantly. Emergency Pulse fires inside 15 km smart radius).*

* **Outcome (Fail Scenario - Suspicious)**:
  ```json
  {
    "score": 85,
    "flags": ["GEOGRAPHIC_ANOMALY", "BULK_UNITS_REQUESTED"],
    "decision": "review",
    "gate3_passed": false
  }
  ```
  *(Request is sent to the Moderator Dashboard instead of firing the pulse).*

### Step 4: Emergency Pulse & Live Tracker
* **Action**: System queries PostGIS and discovers `Donor B` (Rahul) within 1.1 km. Rahul receives a push notification on his device, clicks "Pledge", and inputs a 15-minute ETA.
* **Pledge Payload (`POST /api/pledges`)**:
  ```json
  {
    "request_id": "req_val_1001",
    "donor_id": "donor_rahul_99",
    "eta_minutes": 15
  }
  ```
* **Real-time Live Tracker View**:
  * Siddharth sees Rahul's status update to `en_route`.
  * Real-time Map pin shows: Siddharth (Tata Medical Center) and Rahul moving closer on the route.

---

## 3. Database Bootstrap Script (`supabase_setup.sql`)

Paste this code block directly into the **Supabase SQL Editor** to create all tables, spatial triggers, index profiles, and the PostGIS matching query.

```sql
-- 1. Enable PostGIS Extension
create extension if not exists postgis;

-- 2. Create Users Table
create table public.users (
  id uuid primary key default gen_random_uuid(),
  phone_number text unique not null,
  aadhaar_ref text,
  full_name text not null,
  blood_group text not null,
  role text default 'donor' check (role in ('donor', 'requester', 'verifier', 'moderator')),
  lat float8,
  lng float8,
  location geometry(Point, 4326),
  is_verified boolean default false,
  is_donor_active boolean default true,
  last_donated_at timestamptz,
  fcm_token text,
  total_donations integer default 0,
  badges text[] default '{}',
  created_at timestamptz default now()
);

-- 3. Create Donation Requests Table
create table public.donation_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid references public.users(id),
  blood_group text not null,
  urgency_level text not null check (urgency_level in ('critical', 'urgent', 'planned')),
  status text default 'pending' check (status in ('pending', 'live', 'fulfilled', 'rejected')),
  lat float8 not null,
  lng float8 not null,
  location geometry(Point, 4326),
  hospital_name text not null,
  hospital_address text,
  doc_url text,
  gate1_passed boolean default false,
  gate2_passed boolean default false,
  gate3_passed boolean default false,
  radius_km integer default 5,
  units_needed integer default 1,
  needed_by timestamptz not null,
  created_at timestamptz default now(),
  fulfilled_at timestamptz
);

-- 4. Create Pledges Table
create table public.pledges (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid references public.users(id),
  request_id uuid references public.donation_requests(id),
  status text default 'pledged' check (status in ('pledged', 'en_route', 'completed', 'cancelled')),
  eta_minutes integer not null,
  created_at timestamptz default now()
);

-- 5. Create AI Flags Table
create table public.ai_flags (
  id uuid primary key default gen_random_uuid(),
  request_id uuid unique references public.donation_requests(id),
  risk_score integer check (risk_score >= 0 and risk_score <= 100),
  red_flags text[] default '{}',
  decision text check (decision in ('pass', 'review', 'reject')),
  reviewed_by_mod boolean default false,
  reviewer_id uuid references public.users(id),
  created_at timestamptz default now()
);

-- 6. Create Notifications Table
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id),
  request_id uuid references public.donation_requests(id),
  channel text check (channel in ('push', 'sms', 'email', 'whatsapp')),
  status text default 'sent',
  sent_at timestamptz default now()
);

-- 7. Create Chat Messages Table
create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references public.donation_requests(id),
  sender_id uuid references public.users(id),
  content text not null,
  flagged_by_ai boolean default false,
  created_at timestamptz default now()
);

-- 8. Spatial Location Trigger
create or replace function sync_location()
returns trigger language plpgsql as $$
begin
  if new.lng is not null and new.lat is not null then
    new.location := ST_SetSRID(ST_Point(new.lng, new.lat), 4326);
  end if;
  return new;
end; $$;

create trigger trg_user_loc before insert or update on public.users
for each row execute function sync_location();

create trigger trg_req_loc before insert or update on public.donation_requests
for each row execute function sync_location();

-- 9. PostGIS Donors Within Radius RPC
create or replace function donors_within_radius(
  p_lat float8,
  p_lng float8,
  p_radius_km integer,
  p_blood_group text
) returns table(
  id uuid,
  phone_number text,
  fcm_token text,
  blood_group text
) language sql stable as $$
  select u.id, u.phone_number, u.fcm_token, u.blood_group
  from public.users u
  where u.is_donor_active = true
    and (u.blood_group = p_blood_group or u.blood_group = 'O-')
    and (u.last_donated_at is null or u.last_donated_at < now() - interval '90 days')
    and ST_DWithin(
      u.location::geography,
      ST_Point(p_lng, p_lat)::geography,
      p_radius_km * 1000
    );
$$;

-- 10. Performance Indexes
create index idx_users_location on public.users using gist(location);
create index idx_req_location on public.donation_requests using gist(location);
create index idx_donor_eligible on public.users(is_donor_active, blood_group, last_donated_at);
create index idx_req_status on public.donation_requests(status, urgency_level);

-- 11. Enable Row Level Security (RLS)
alter table public.users enable row level security;
create policy users_self on public.users using (auth.uid() = id);

-- 12. Enable Supabase Realtime Publication for live updates
alter publication supabase_realtime add table public.donation_requests;
alter publication supabase_realtime add table public.pledges;
alter publication supabase_realtime add table public.notifications;
```
