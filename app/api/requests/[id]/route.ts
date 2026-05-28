// app/api/requests/[id]/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '../../../../lib/supabase/server';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const id = params.id;
  const supabase = createClient();

  const { data, error } = await supabase
    .from('donation_requests')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) {
    // Return mock details for demo
    return NextResponse.json({
      success: true,
      request: {
        id,
        blood_group: 'AB+',
        urgency_level: 'critical',
        units_needed: 2,
        hospital_name: 'Tata Medical Center',
        hospital_address: '14, MAR, DH Block(Newtown), Action Area I, Newtown, Kolkata, West Bengal 700160',
        needed_by: new Date(Date.now() + 18000000).toISOString(),
        created_at: new Date().toISOString()
      }
    });
  }

  return NextResponse.json({ success: true, request: data });
}
