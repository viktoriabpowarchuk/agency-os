import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { clientIds, healthScore, isArchived } = await request.json();
    const db = await readDB();

    if (!db.clientStatuses) db.clientStatuses = {};
    
    // Processa todos os IDs em uma única transação de memória
    clientIds.forEach((clientId: number | string) => {
      const id = String(clientId);
      db.clientStatuses[id] = {
        ...(db.clientStatuses[id] || {}),
        ...(healthScore !== undefined && { healthScore }),
        ...(isArchived !== undefined && { isArchived })
      };
    });

    // Uma única escrita no arquivo físico
    const success = await writeDB(db);
    
    if (!success) throw new Error('Bulk write failed');

    return NextResponse.json({ success: true, count: clientIds.length });
  } catch (error) {
    console.error('API Bulk Status Error:', error);
    return NextResponse.json({ error: 'Failed to update multiple statuses' }, { status: 500 });
  }
}
