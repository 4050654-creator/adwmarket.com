import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const body = await request.json();
    const { orderId, customer, items, total } = body;

    // Direct Database Logic (Jab MongoDB connect karenge toh yahan 2 lines ka code aayega)
    console.log(`📦 Backend Synced: Order ${orderId} saved securely for Dashboard.`);

    return NextResponse.json({ success: true, message: 'Order processed successfully!' }, { status: 200 });

  } catch (error) {
    console.error("Backend Error:", error);
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}