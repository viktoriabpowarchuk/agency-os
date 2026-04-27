import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';

export async function GET() {
  const db = await readDB();
  return NextResponse.json({ 
    squads: db.squads || [],
    collaborators: db.collaborators || []
  });
}

export async function POST(request: Request) {
  try {
    const { squadId, members } = await request.json();
    const db = await readDB();
    
    db.squads = db.squads.map((s: any) => 
      s.id === squadId ? { ...s, members } : s
    );
    
    await writeDB(db);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update squad' }, { status: 500 });
  }
}
