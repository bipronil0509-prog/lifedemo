// app/api/pulse/trigger/route.ts
import { NextResponse } from 'next/server';
import { triggerPulse } from '@/lib/pulse';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { requestId } = body;

    if (!requestId) {
      return NextResponse.json({ success: false, message: 'Missing requestId parameter' }, { status: 400 });
    }

    const pulseResult = await triggerPulse(requestId);
    return NextResponse.json(pulseResult);
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Pulse execution failed' }, { status: 500 });
  }
}
