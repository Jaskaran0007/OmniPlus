import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Worker from '@/models/Worker';

export async function POST(req) {
  try {
    const body = await req.json();
    const { fullName, profession, aadhaarNumber, phone } = body;

    if (!fullName || !profession || !aadhaarNumber || !phone) {
      return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 });
    }

    if (!/^[0-9]{12}$/.test(aadhaarNumber)) {
      return NextResponse.json({ success: false, message: 'Invalid Aadhaar number format' }, { status: 400 });
    }

    await connectToDatabase();

    // Check if worker already exists with this Aadhaar
    const existingWorker = await Worker.findOne({ aadhaarNumber });
    if (existingWorker) {
      return NextResponse.json({ success: false, message: 'A worker with this Aadhaar number is already registered' }, { status: 409 });
    }

    const newWorker = await Worker.create({
      fullName,
      profession,
      aadhaarNumber,
      phone,
    });

    return NextResponse.json({ success: true, data: newWorker }, { status: 201 });
  } catch (error) {
    console.error('Worker registration error:', error);
    return NextResponse.json({ success: false, message: 'Internal Server Error', error: error.message }, { status: 500 });
  }
}
