import type { Metadata } from 'next';
import { Inter, Manrope } from 'next/font/google';
import './globals.css';
import QueryProvider from '@/components/QueryProvider';
import { DateRangeProvider } from '@/lib/context/DateRangeContext';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  weight: ['800'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'HMS 360 — Hospital Management System',
  description: 'Complete hospital management dashboard',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
        <QueryProvider>
          <DateRangeProvider>
            {children}
          </DateRangeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
