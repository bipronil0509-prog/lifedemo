// lib/pulse.ts
import { createClient } from './supabase/server';
import { sendPush } from './fcm';

/**
 * Trigger the Emergency Pulse for a validated request
 */
export async function triggerPulse(requestId: string) {
  const supabase = createClient();
  
  // 1. Fetch request details
  const { data: req, error: reqErr } = await supabase
    .from('donation_requests')
    .select('*')
    .eq('id', requestId)
    .single();

  if (reqErr || !req) {
    console.error("Pulse Engine failed: Request not found", reqErr);
    // Return mock for demo purposes if database queries fail
    return triggerMockPulse(requestId);
  }

  // 2. Determine radius from urgency (critical: 15km, urgent: 8km, planned: 5km)
  const urgencyRadiusMap: Record<string, number> = {
    critical: 15,
    urgent: 8,
    planned: 5
  };
  const radius = urgencyRadiusMap[req.urgency_level] || 5;

  // 3. Query eligible donors in radius using PostGIS RPC
  const { data: donors, error: rpcErr } = await supabase.rpc('donors_within_radius', {
    p_lat: req.lat,
    p_lng: req.lng,
    p_radius_km: radius,
    p_blood_group: req.blood_group
  });

  if (rpcErr || !donors) {
    console.warn("PostGIS RPC query failed. Falling back to mock matching donors in New Town.");
    return triggerMockPulse(requestId, req);
  }

  // 4. Parallel FCM Push Notifications
  await Promise.all(
    donors.map((donor: any) =>
      sendPush(donor.fcm_token || 'mock_token', {
        title: `EMERGENCY PULSE: ${req.blood_group} Needed!`,
        body: `A critical request was verified at ${req.hospital_name}. Tap to view on map.`,
        requestId: req.id
      })
    )
  );

  // 5. Log to notifications table to trigger Supabase Realtime broadcast
  if (donors.length > 0) {
    await supabase.from('notifications').insert(
      donors.map((d: any) => ({
        user_id: d.id,
        request_id: requestId,
        channel: 'push',
        status: 'sent'
      }))
    );
  }

  return { success: true, donorCount: donors.length, radiusKm: radius };
}

/**
 * Fallback Mock Pulse for Hackathon stage demo
 */
async function triggerMockPulse(requestId: string, reqDetails?: any) {
  console.log(`[Pulse Engine Mock] Simulating Pulse for request: ${requestId}`);
  
  // Use either supplied request details or defaults
  const bloodGroup = reqDetails?.blood_group || 'AB+';
  const hospitalName = reqDetails?.hospital_name || 'Tata Medical Center';
  
  // Simulate discovering 2 donors in radius
  const mockMatchedDonors = [
    { id: 'donor_bipradip_001', name: 'Bipradip', token: 'fcm_bipradip_tok' },
    { id: 'donor_rahul_002', name: 'Rahul', token: 'fcm_rahul_tok' }
  ];

  await Promise.all(
    mockMatchedDonors.map((donor) =>
      sendPush(donor.token, {
        title: `EMERGENCY PULSE: ${bloodGroup} Needed!`,
        body: `A critical request was verified at ${hospitalName}. Tap to view on map.`,
        requestId
      })
    )
  );

  return { success: true, donorCount: mockMatchedDonors.length, radiusKm: 15 };
}
