import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get('email');

  if (!email) {
    return new NextResponse('קישור לא תקין', { status: 400 });
  }

  const decoded = Buffer.from(email, 'base64').toString('utf-8');
  db.prepare('UPDATE contacts SET subscribed = 0 WHERE email = ?').run(decoded);

  return new NextResponse(`
    <!DOCTYPE html>
    <html dir="rtl" lang="he">
    <head>
      <meta charset="UTF-8">
      <title>הסרה מהרשימה</title>
      <style>
        body { font-family: Arial, sans-serif; text-align: center; padding: 60px; background: #f9fafb; }
        .box { background: white; padding: 40px; border-radius: 12px; max-width: 400px; margin: 0 auto; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
        h1 { color: #111; }
        p { color: #555; }
      </style>
    </head>
    <body>
      <div class="box">
        <h1>הוסרת בהצלחה</h1>
        <p>כתובת האימייל <strong>${decoded}</strong> הוסרה מרשימת התפוצה.</p>
      </div>
    </body>
    </html>
  `, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
