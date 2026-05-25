import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import db from '@/lib/db';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  const { campaignId } = await req.json();

  const campaign = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(campaignId) as {
    id: number; name: string; subject: string; html: string; status: string;
  } | undefined;

  if (!campaign) {
    return NextResponse.json({ error: 'קמפיין לא נמצא' }, { status: 404 });
  }

  if (campaign.status === 'sent') {
    return NextResponse.json({ error: 'קמפיין זה כבר נשלח' }, { status: 400 });
  }

  const contacts = db.prepare(
    'SELECT * FROM contacts WHERE subscribed = 1'
  ).all() as { id: number; email: string; name: string | null }[];

  if (contacts.length === 0) {
    return NextResponse.json({ error: 'אין אנשי קשר מנויים' }, { status: 400 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  let sent = 0;
  const errors: string[] = [];

  for (const contact of contacts) {
    const encodedEmail = Buffer.from(contact.email).toString('base64');
    const unsubscribeUrl = `${appUrl}/api/unsubscribe?email=${encodedEmail}`;

    const htmlWithUnsubscribe = `
      ${campaign.html}
      <div style="margin-top:40px;padding:20px;border-top:1px solid #eee;text-align:center;font-size:12px;color:#999;direction:rtl;">
        קיבלת אימייל זה כי נרשמת לרשימת התפוצה שלנו.<br/>
        <a href="${unsubscribeUrl}" style="color:#999;">לחץ כאן להסרה מהרשימה</a>
      </div>
    `;

    try {
      await resend.emails.send({
        from: process.env.MAIL_FROM || 'onboarding@resend.dev',
        to: contact.email,
        subject: campaign.subject,
        html: htmlWithUnsubscribe,
      });

      db.prepare(
        'INSERT INTO sends (campaign_id, contact_id, status) VALUES (?, ?, ?)'
      ).run(campaign.id, contact.id, 'sent');

      sent++;
    } catch (err) {
      errors.push(contact.email);
      db.prepare(
        'INSERT INTO sends (campaign_id, contact_id, status) VALUES (?, ?, ?)'
      ).run(campaign.id, contact.id, 'failed');
    }
  }

  db.prepare(
    'UPDATE campaigns SET status = ?, sent_count = ?, sent_at = datetime("now") WHERE id = ?'
  ).run('sent', sent, campaign.id);

  return NextResponse.json({ sent, errors, total: contacts.length });
}
