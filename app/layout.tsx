import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'מערכת אימייל',
  description: 'שליחת ניוזלטרים וניהול אנשי קשר',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body className="bg-gray-50 min-h-screen">
        <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-6">
          <span className="font-bold text-lg text-blue-700">מערכת אימייל</span>
          <a href="/" className="text-gray-600 hover:text-blue-600 transition-colors">בית</a>
          <a href="/contacts" className="text-gray-600 hover:text-blue-600 transition-colors">אנשי קשר</a>
          <a href="/campaigns" className="text-gray-600 hover:text-blue-600 transition-colors">קמפיינים</a>
          <a href="/campaigns/new" className="mr-auto bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm">
            + קמפיין חדש
          </a>
        </nav>
        <main className="max-w-5xl mx-auto px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
