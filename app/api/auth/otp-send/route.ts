// app/api/auth/otp-send/route.ts
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone, aadhaar_no } = body;

    if (!phone || !aadhaar_no) {
      return NextResponse.json({ success: false, message: 'Missing fields' }, { status: 400 });
    }

    console.log(`[Mock OTP Sent] To phone: ${phone} (Aadhaar: ${aadhaar_no})`);

    return NextResponse.json({
      success: true,
      status: 'success',
      message: 'OTP sent to mobile successfully'
    });
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
