'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

type Campaign = { id: number; name: string; subject: string; html: string; status: string; sent_count: number };

export default function SendCampaignPage() {
  const { id } = useParams();
  const router = useRouter();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [contactCount, setContactCount] = useState(0);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<{ sent: number; errors: string[]; total: number } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/campaigns').then(r => r.json()).then((campaigns: Campaign[]) => {
      const found = campaigns.find(c => c.id === Number(id));
      setCampaign(found || null);
    });
    fetch('/api/contacts').then(r => r.json()).then((contacts: { subscribed: number }[]) => {
      setContactCount(contacts.filter(c => c.subscribed).length);
    });
  }, [id]);

  const send = async () => {
    setSending(true);
    setError('');
    const res = await fetch('/api/campaigns/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ campaignId: Number(id) }),
    });
    const data = await res.json();
    setSending(false);
    if (!res.ok) {
      setError(data.error || 'שגיאה בשליחה');
    } else {
      setResult(data);
    }
  };

  if (!campaign) return <div className="text-gray-400 p-8">טוען...</div>;

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">שליחת קמפיין</h1>

      {result ? (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-green-800 mb-2">נשלח בהצלחה!</h2>
          <p className="text-green-700">נשלח ל-<strong>{result.sent}</strong> אנשי קשר מתוך {result.total}</p>
          {result.errors.length > 0 && (
            <p className="text-red-500 text-sm mt-2">נכשל עבור: {result.errors.join(', ')}</p>
          )}
          <button onClick={() => router.push('/campaigns')} className="mt-4 bg-green-700 text-white px-5 py-2 rounded-lg text-sm hover:bg-green-800">
            חזור לקמפיינים
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="space-y-4 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">שם:</span>
              <span className="font-medium text-gray-800">{campaign.name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">נושא:</span>
              <span className="font-medium text-gray-800">{campaign.subject}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">נשלח ל:</span>
              <span className="font-medium text-blue-600">{contactCount} אנשי קשר מנויים</span>
            </div>
          </div>

          <div className="mb-6">
            <p className="text-sm font-medium text-gray-700 mb-2">תצוגה מקדימה:</p>
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <iframe srcDoc={campaign.html} className="w-full h-48" sandbox="allow-same-origin" title="תצוגה מקדימה" />
            </div>
          </div>

          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

          {campaign.status === 'sent' ? (
            <p className="text-gray-500 text-sm">קמפיין זה כבר נשלח</p>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <p className="text-yellow-800 text-sm font-medium mb-1">שים לב לפני שליחה:</p>
              <ul className="text-yellow-700 text-sm space-y-1 list-disc list-inside">
                <li>ודאי שכל אנשי הקשר הסכימו לקבל אימיילים</li>
                <li>קישור הסרה מהרשימה יתווסף אוטומטית</li>
                <li>לא ניתן לבטל את השליחה לאחר אישור</li>
              </ul>
            </div>
          )}

          {campaign.status !== 'sent' && (
            <button
              onClick={send}
              disabled={sending || contactCount === 0}
              className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 font-medium"
            >
              {sending ? 'שולח...' : `שלח ל-${contactCount} אנשי קשר`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
