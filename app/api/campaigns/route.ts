import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  const campaigns = db.prepare('SELECT * FROM campaigns ORDER BY created_at DESC').all();
  return NextResponse.json(campaigns);
}

export async function POST(req: NextRequest) {
  const { name, subject, html } = await req.json();

  if (!name || !subject || !html) {
    return NextResponse.json({ error: 'חסרים שדות' }, { status: 400 });
  }

  const result = db.prepare(
    'INSERT INTO campaigns (name, subject, html) VALUES (?, ?, ?)'
  ).run(name, subject, html);

  return NextResponse.json({ id: result.lastInsertRowid });
}
