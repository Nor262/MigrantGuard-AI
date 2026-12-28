import { RoleFlows } from '@/components/portal/pages';

export default async function Page({ params }: { params: Promise<{ role: string }> }) {
  return <RoleFlows path={(await params).role} />;
}
