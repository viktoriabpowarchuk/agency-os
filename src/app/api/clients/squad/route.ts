import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export const dynamic = 'force-dynamic';

const dbPath = path.join(process.cwd(), 'src/data/db.json');

export async function POST(request: Request) {
  try {
    const { clientId, squadName } = await request.json();
    const data = await fs.readFile(dbPath, 'utf8');
    const db = JSON.parse(data);

    if (!db.clientSquads) db.clientSquads = {};
    
    // Força o ID a ser string para consistência no db.json
    const id = String(clientId);
    db.clientSquads[id] = squadName;

    await fs.writeFile(dbPath, JSON.stringify(db, null, 2));
    return NextResponse.json({ success: true, updatedId: id });
  } catch (error) {
    console.error('API Squad Error:', error);
    return NextResponse.json({ error: 'Failed to update squad' }, { status: 500 });
  }
}
