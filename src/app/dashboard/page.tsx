import { redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import DashboardLayout from '@/components/layout/dashboard-layout'
import StandingsCard from '@/components/dashboard/standings-card'
import TeamGrids from '@/components/dashboard/team-grids'
import RulesCard from '@/components/dashboard/rules-card'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/auth/signin')
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Track your team&apos;s progress and league standings
          </p>
        </div>

        {/* Standings */}
        <StandingsCard />

        {/* Team Grids */}
        <TeamGrids />

        {/* Rules */}
        <RulesCard />
      </div>
    </DashboardLayout>
  )
}


