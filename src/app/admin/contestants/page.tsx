import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import ContestantManager from '@/components/admin/contestant-manager'

export default async function AdminContestantsPage() {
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
        <h1 className="text-2xl font-bold text-gray-900">Contestant Management</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage contestant names, status, and information
        </p>
      </div>

      <ContestantManager />
    </div>
  )
}


