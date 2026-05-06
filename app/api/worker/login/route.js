import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Worker from '@/models/Worker';

export async function POST(req) {
  try {
    const body = await req.json();
    const { aadhaarNumber } = body;

    if (!aadhaarNumber) {
      return NextResponse.json({ success: false, message: 'Aadhaar number is required for login' }, { status: 400 });
    }

    await connectToDatabase();

    const worker = await Worker.findOne({ aadhaarNumber });
    
    if (!worker) {
      return NextResponse.json({ success: false, message: 'Worker not found. Please register first.' }, { status: 404 });
    }

    // In a real app, you would verify an OTP or password here. 
    // For this simple example, if the Aadhaar exists, we log them in.

    return NextResponse.json({ success: true, data: worker }, { status: 200 });
  } catch (error) {
    console.error('Worker login error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error', error: error.message }, { status: 500 });
  }
}
