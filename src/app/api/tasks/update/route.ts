import { NextResponse } from 'next/server';
import { ekyte } from '@/lib/ekyte';

export async function POST(request: Request) {
  try {
    const { taskId, dueDate, situation, executorId } = await request.json();
    
    if (!taskId) {
      return NextResponse.json({ error: 'Task ID is required' }, { status: 400 });
    }

    const updateData: any = {};
    
    if (dueDate) updateData.currentDueDate = dueDate;
    if (situation) updateData.situation = parseInt(situation);
    if (executorId) updateData.executorId = executorId;

    // Sincronização Real com Ekyte V2
    await ekyte.updateTask(taskId, updateData);

    return NextResponse.json({ 
      success: true, 
      taskId, 
      updatedFields: Object.keys(updateData) 
    });
  } catch (error: any) {
    console.error('Task Update API Error:', error);
    return NextResponse.json({ error: 'Failed to update task in Ekyte' }, { status: 500 });
  }
}
