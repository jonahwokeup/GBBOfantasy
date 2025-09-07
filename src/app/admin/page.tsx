import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import DraftManager from '@/components/admin/draft-manager'

export default async function AdminPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/signin')
  }

  if (session.user.role !== 'ADMIN') {
    redirect('/dashboard')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Draft Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Run the snake draft to assign contestants to teams
        </p>
      </div>

      <DraftManager />
    </div>
  )
}


