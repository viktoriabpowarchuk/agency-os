import { NextResponse } from 'next/server';
import { ekyte } from '@/lib/ekyte';

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { taskId, ...data } = body;

    if (!taskId) {
      return NextResponse.json({ error: 'taskId is required' }, { status: 400 });
    }

    await ekyte.updateTask(taskId, data);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Update Task API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
