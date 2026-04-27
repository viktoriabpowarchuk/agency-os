import { NextResponse } from 'next/server';
import { ekyte } from '@/lib/ekyte';
import { readDB, writeDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const data = await request.json();
    console.log('[Task Create API] Iniciando criação:', data.title);

    // 1. Tenta criar no Ekyte primeiro (Fidelidade Total)
    let newTask;
    try {
      newTask = await ekyte.createTask({
        workspaceId: parseInt(data.workspaceId),
        title: data.title,
        situation: data.situation || 1, 
        currentDueDate: data.dueDate,
        description: data.description,
        executorId: data.executorId,
        // No Ekyte real, phases podem ser enviados como metadados ou sub-etapas se o plano permitir
      });
    } catch (ekyteError: any) {
      console.error('[Task Create API] Erro no Ekyte:', ekyteError.message);
      // Se o Ekyte falhar, ainda queremos que a Viktória veja a pauta na plataforma (Modo Local)
      newTask = { 
        id: Date.now(), 
        title: data.title + " (Sincronização Pendente)", 
        workspaceId: data.workspaceId,
        situation: 1,
        isSyncPending: true 
      };
    }

    // 2. Salva SEMPRE no banco de dados local para garantir persistência 100%
    const db = await readDB();
    if (!db.localTasks) db.localTasks = [];
    
    const taskRecord = {
      ...newTask,
      phases: data.phases || [],
      priority: data.priority,
      createdAt: new Date().toISOString()
    };
    
    db.localTasks.push(taskRecord);
    await writeDB(db);

    console.log('[Task Create API] Salvo com sucesso no banco local.');
    return NextResponse.json({ success: true, task: taskRecord });
  } catch (error: any) {
    console.error('[Task Create API] Erro crítico:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
