import type { Metadata } from 'next';
import { Inter, Manrope, DM_Sans } from 'next/font/google';
import './globals.css';
import QueryProvider from '@/components/QueryProvider';
import { DateRangeProvider } from '@/lib/context/DateRangeContext';
import { SidebarProvider } from '@/lib/context/SidebarContext';
import { ToastProvider } from '@/lib/context/ToastContext';
import { AuthProvider } from '@/lib/context/AuthContext';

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

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  weight: ['500'],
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
    <html lang="en" className={`${inter.variable} ${manrope.variable} ${dmSans.variable}`}>
      <body style={{ fontFamily: 'var(--font-inter), Inter, sans-serif' }}>
        <QueryProvider>
          <AuthProvider>
          <DateRangeProvider>
            <SidebarProvider>
              <ToastProvider>
                {children}
              </ToastProvider>
            </SidebarProvider>
          </DateRangeProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
