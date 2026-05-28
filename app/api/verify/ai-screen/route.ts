// app/api/verify/ai-screen/route.ts
import { NextResponse } from 'next/server';
import { aiScreenRequest } from '@/lib/claude';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { bloodGroup, units, urgency, lat, lng, hospital_name } = body;

    // Default mock inputs for evaluation calculations
    const requesterPhone = '+919876543210';
    const requesterCity = 'Kolkata';
    const activeRequestsCount = 0;
    
    // Target: Tata Medical Center [22.5802, 88.4812]
    // Calculate simple coordinate distance in km (Haversine formula approximation)
    const lat1 = lat;
    const lon1 = lng;
    const lat2 = 22.5802;
    const lon2 = 88.4812;
    
    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distanceKm = R * c;

    const result = await aiScreenRequest(
      requesterPhone,
      requesterCity,
      bloodGroup,
      units,
      urgency,
      activeRequestsCount,
      distanceKm
    );

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Threat screening failed' }, { status: 500 });
  }
}
