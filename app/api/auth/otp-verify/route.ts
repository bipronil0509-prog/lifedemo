// app/api/auth/otp-verify/route.ts
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone, otp, aadhaar_no } = body;

    if (!phone || !otp) {
      return NextResponse.json({ success: false, message: 'Missing fields' }, { status: 400 });
    }

    if (otp !== '123456' && otp.length !== 6) {
      return NextResponse.json({ success: false, message: 'Invalid OTP code' }, { status: 400 });
    }

    // Initialize mock cookie session
    const mockUser = {
      id: `usr_${Math.floor(Math.random() * 100000)}`,
      phone_number: phone,
      full_name: 'Siddharth Sen',
      aadhaar_ref: 'mock_sha256_ref_aadhaar',
      role: 'requester'
    };

    const cookieStore = await cookies();
    cookieStore.set('lifelink_mock_user', JSON.stringify(mockUser), { path: '/' });

    return NextResponse.json({
      success: true,
      status: 'success',
      user: mockUser
    });
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}
