'use client';

import { useEffect, useRef, useState } from 'react';

type Contact = { id: number; email: string; name: string | null; subscribed: number; created_at: string };

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const load = () =>
    fetch('/api/contacts').then(r => r.json()).then(setContacts);

  useEffect(() => { load(); }, []);

  const upload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setLoading(true);
    setMessage('');
    const form = new FormData();
    form.append('file', file);
    const res = await fetch('/api/contacts', { method: 'POST', body: form });
    const data = await res.json();
    setMessage(`יובאו ${data.imported} אנשי קשר בהצלחה`);
    setLoading(false);
    load();
    if (fileRef.current) fileRef.current.value = '';
  };

  const remove = async (id: number) => {
    await fetch('/api/contacts', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    load();
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">אנשי קשר</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-8">
        <h2 className="font-semibold text-gray-700 mb-4">העלאת קובץ CSV</h2>
        <p className="text-gray-500 text-sm mb-4">
          הקובץ צריך להכיל עמודות: <code className="bg-gray-100 px-1 rounded">email</code> ו-<code className="bg-gray-100 px-1 rounded">name</code> (אופציונלי)
        </p>
        <div className="flex items-center gap-4">
          <input
            ref={fileRef}
            type="file"
            accept=".csv"
            className="text-sm text-gray-600 file:ml-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          <button
            onClick={upload}
            disabled={loading}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 text-sm"
          >
            {loading ? 'מייבא...' : 'ייבוא'}
          </button>
        </div>
        {message && <p className="mt-3 text-green-600 text-sm font-medium">{message}</p>}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h2 className="font-semibold text-gray-700">רשימת אנשי קשר ({contacts.length})</h2>
        </div>
        {contacts.length === 0 ? (
          <div className="p-12 text-center text-gray-400">אין אנשי קשר עדיין</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-right px-6 py-3 text-gray-500 font-medium">אימייל</th>
                <th className="text-right px-6 py-3 text-gray-500 font-medium">שם</th>
                <th className="text-right px-6 py-3 text-gray-500 font-medium">סטטוס</th>
                <th className="text-right px-6 py-3 text-gray-500 font-medium">תאריך</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {contacts.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 text-gray-800">{c.email}</td>
                  <td className="px-6 py-3 text-gray-600">{c.name || '-'}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${c.subscribed ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {c.subscribed ? 'פעיל' : 'הסיר'}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-gray-400">{c.created_at.split(' ')[0]}</td>
                  <td className="px-6 py-3 text-left">
                    <button onClick={() => remove(c.id)} className="text-red-400 hover:text-red-600 text-xs">מחק</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
