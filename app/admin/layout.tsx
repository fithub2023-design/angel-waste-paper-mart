import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { getAdminSession } from '@/lib/auth';
import Sidebar from '@/components/admin/Sidebar';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers();
  const pathname = headersList.get('x-pathname') || '';

  const session = await getAdminSession();

  if (!session && !pathname.includes('/admin/login')) {
    redirect('/admin/login');
  }

  if (pathname.includes('/admin/login')) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-gray-50" style={{ background: '#f8fafc', minHeight: '100vh', display: 'flex', fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <Sidebar />
      <main className="flex-1 p-4 md:p-8 pt-16 md:pt-8 max-w-full overflow-x-hidden" style={{ flex: 1, padding: '1.5rem', paddingTop: '5rem', overflowX: 'hidden' }}>
        {children}
      </main>
    </div>
  );
}