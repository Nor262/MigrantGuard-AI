import { RoleScreen } from '@/components/portal/pages';

export default async function Page({ params }: { params: Promise<{ role: string; screen: string }> }) {
  const { role, screen } = await params;
  return <RoleScreen path={role} slug={screen} />;
}
