import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { clientId, ...updates } = await request.json();
    const db = await readDB();
    
    if (!db.clientStatuses) db.clientStatuses = {};
    
    const idStr = String(clientId);
    
    // Merge updates
    db.clientStatuses[idStr] = {
      ...(db.clientStatuses[idStr] || {}),
      ...updates,
      updatedAt: new Date().toISOString()
    };

    // Forçar persistência imediata
    await writeDB(db);

    console.log(`[Status API] Sucesso: Cliente ${idStr} atualizado com ${JSON.stringify(updates)}`);
    return NextResponse.json({ success: true, clientStatus: db.clientStatuses[idStr] });
  } catch (error: any) {
    console.error('[Status API] Erro:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
