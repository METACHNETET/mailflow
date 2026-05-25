'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function NewCampaignPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [html, setHtml] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const save = async (sendNow: boolean) => {
    if (!name || !subject || !html) {
      setError('יש למלא את כל השדות');
      return;
    }
    setLoading(true);
    setError('');

    const res = await fetch('/api/campaigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, subject, html }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || 'שגיאה בשמירה');
      setLoading(false);
      return;
    }

    if (sendNow) {
      router.push(`/campaigns/${data.id}`);
    } else {
      router.push('/campaigns');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">קמפיין חדש</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">שם הקמפיין (לשימוש פנימי)</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="לדוגמה: ניוזלטר מאי 2025"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">נושא האימייל</label>
            <input
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="מה המקבל יראה בנושא"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-gray-700">קוד HTML של האימייל</label>
              <span className="text-xs text-gray-400">הכן את הקוד עם ChatGPT / Claude ולאחר מכן הדבק כאן</span>
            </div>
            <textarea
              value={html}
              onChange={e => setHtml(e.target.value)}
              rows={14}
              className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              placeholder="הדבק כאן את קוד ה-HTML של האימייל..."
              dir="ltr"
            />
          </div>

          {html && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">תצוגה מקדימה</label>
              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <iframe
                  srcDoc={html}
                  className="w-full h-64"
                  sandbox="allow-same-origin"
                  title="תצוגה מקדימה"
                />
              </div>
            </div>
          )}

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => save(true)}
              disabled={loading}
              className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 text-sm font-medium"
            >
              {loading ? 'שומר...' : 'שמור ועבור לשליחה'}
            </button>
            <button
              onClick={() => save(false)}
              disabled={loading}
              className="bg-gray-100 text-gray-700 px-6 py-2.5 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 text-sm font-medium"
            >
              שמור כטיוטה
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
