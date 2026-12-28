import { RoleHome } from '@/components/portal/pages';

export default async function Page({ params }: { params: Promise<{ role: string }> }) {
  return <RoleHome path={(await params).role} />;
}
