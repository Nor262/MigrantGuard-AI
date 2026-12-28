import { RoleFlow } from '@/components/portal/pages';

export default async function Page({ params }: { params: Promise<{ role: string; code: string }> }) {
  const { role, code } = await params;
  return <RoleFlow path={role} code={code} />;
}
