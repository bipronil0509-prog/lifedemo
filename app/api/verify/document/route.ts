// app/api/verify/document/route.ts
import { NextResponse } from 'next/server';
import { validateHospitalDocument } from '@/lib/claude';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { doc_url, blood_group } = body;

    if (!doc_url || !blood_group) {
      return NextResponse.json({ success: false, message: 'Missing fields' }, { status: 400 });
    }

    const result = await validateHospitalDocument(doc_url, blood_group);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return NextResponse.json({ success: false, message: 'OCR server verification failed' }, { status: 500 });
  }
}
