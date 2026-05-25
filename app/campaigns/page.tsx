'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Campaign = { id: number; name: string; subject: string; status: string; sent_count: number; created_at: string; sent_at: string | null };

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  useEffect(() => {
    fetch('/api/campaigns').then(r => r.json()).then(setCampaigns);
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">קמפיינים</h1>
        <Link href="/campaigns/new" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm">
          + קמפיין חדש
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {campaigns.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <p className="mb-4">אין קמפיינים עדיין</p>
            <Link href="/campaigns/new" className="text-blue-600 hover:underline text-sm">צור קמפיין ראשון</Link>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-right px-6 py-3 text-gray-500 font-medium">שם</th>
                <th className="text-right px-6 py-3 text-gray-500 font-medium">נושא</th>
                <th className="text-right px-6 py-3 text-gray-500 font-medium">סטטוס</th>
                <th className="text-right px-6 py-3 text-gray-500 font-medium">נשלח ל</th>
                <th className="text-right px-6 py-3 text-gray-500 font-medium">תאריך</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {campaigns.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium text-gray-800">{c.name}</td>
                  <td className="px-6 py-3 text-gray-600">{c.subject}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${c.status === 'sent' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {c.status === 'sent' ? 'נשלח' : 'טיוטה'}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-gray-600">{c.sent_count || '-'}</td>
                  <td className="px-6 py-3 text-gray-400">{(c.sent_at || c.created_at).split(' ')[0]}</td>
                  <td className="px-6 py-3 text-left">
                    {c.status !== 'sent' && (
                      <Link href={`/campaigns/${c.id}`} className="text-blue-500 hover:text-blue-700 text-xs">שלח</Link>
                    )}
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
