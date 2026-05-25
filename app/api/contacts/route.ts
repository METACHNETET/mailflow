import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import Papa from 'papaparse';

export async function GET() {
  const contacts = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC').all();
  return NextResponse.json(contacts);
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get('file') as File;

  if (!file) {
    return NextResponse.json({ error: 'לא נבחר קובץ' }, { status: 400 });
  }

  const text = await file.text();
  const { data } = Papa.parse<{ email: string; name?: string }>(text, {
    header: true,
    skipEmptyLines: true,
  });

  const insert = db.prepare(
    'INSERT OR IGNORE INTO contacts (email, name) VALUES (?, ?)'
  );
  const insertMany = db.transaction((rows: { email: string; name?: string }[]) => {
    let count = 0;
    for (const row of rows) {
      if (row.email) {
        insert.run(row.email.trim().toLowerCase(), row.name?.trim() || null);
        count++;
      }
    }
    return count;
  });

  const count = insertMany(data);
  return NextResponse.json({ imported: count });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  db.prepare('DELETE FROM contacts WHERE id = ?').run(id);
  return NextResponse.json({ ok: true });
}
