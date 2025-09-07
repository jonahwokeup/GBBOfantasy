import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import DashboardLayout from '@/components/layout/dashboard-layout'
import ContestantsGrid from '@/components/contestants/contestants-grid'

export default async function ContestantsPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/signin')
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Contestants</h1>
          <p className="mt-1 text-sm text-gray-500">
            View all contestants and their current status
          </p>
        </div>

        <ContestantsGrid />
      </div>
    </DashboardLayout>
  )
}


