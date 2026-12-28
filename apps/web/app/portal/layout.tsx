import type { Metadata } from 'next';
import { I18nProvider } from '@/components/i18n/I18nProvider';
import { PortalProvider } from '@/components/portal/store';

export const metadata: Metadata = { title: 'MigrantGuard AI — Quyền lao động có bằng chứng' };

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <PortalProvider>{children}</PortalProvider>
    </I18nProvider>
  );
}
