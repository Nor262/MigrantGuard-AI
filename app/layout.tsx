import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MigrantGuard AI',
  description: 'Payroll & rights protection platform for migrant workers',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
