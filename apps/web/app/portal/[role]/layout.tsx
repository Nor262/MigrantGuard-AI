import { notFound } from 'next/navigation';
import { RoleGate } from '@/components/portal/RoleGate';

const PATHS = ['lao-dong', 'chuyen-vien', 'van-hanh'];

export default async function RoleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;
  if (!PATHS.includes(role)) notFound();
  return <RoleGate path={role}>{children}</RoleGate>;
}
