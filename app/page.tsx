'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [stats, setStats] = useState({ contacts: 0, campaigns: 0, sent: 0 });

  useEffect(() => {
    Promise.all([
      fetch('/api/contacts').then(r => r.json()),
      fetch('/api/campaigns').then(r => r.json()),
    ]).then(([contacts, campaigns]) => {
      const sent = campaigns.filter((c: { status: string }) => c.status === 'sent').length;
      setStats({ contacts: contacts.length, campaigns: campaigns.length, sent });
    });
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-2">שלום!</h1>
      <p className="text-gray-500 mb-8">ברוכה הבאה למערכת ניהול האימיילים שלך</p>

      <div className="grid grid-cols-3 gap-6 mb-10">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="text-3xl font-bold text-blue-600 mb-1">{stats.contacts}</div>
          <div className="text-gray-500 text-sm">אנשי קשר</div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="text-3xl font-bold text-purple-600 mb-1">{stats.campaigns}</div>
          <div className="text-gray-500 text-sm">קמפיינים</div>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="text-3xl font-bold text-green-600 mb-1">{stats.sent}</div>
          <div className="text-gray-500 text-sm">נשלחו</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Link href="/contacts" className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:border-blue-300 transition-colors block">
          <div className="text-xl mb-2">👥</div>
          <h2 className="font-semibold text-gray-800 mb-1">ניהול אנשי קשר</h2>
          <p className="text-gray-500 text-sm">העלאת רשימה מ-CSV, צפייה ומחיקה</p>
        </Link>
        <Link href="/campaigns/new" className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:border-blue-300 transition-colors block">
          <div className="text-xl mb-2">✉️</div>
          <h2 className="font-semibold text-gray-800 mb-1">קמפיין חדש</h2>
          <p className="text-gray-500 text-sm">הדבקת קוד HTML ושליחה לכל הרשימה</p>
        </Link>
      </div>
    </div>
  );
}
