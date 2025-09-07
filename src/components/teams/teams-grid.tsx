'use client'

import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { Users, Trophy, ArrowRight } from 'lucide-react'

interface Team {
  id: string
  name: string
  totalScore: number
  coach: {
    name: string
  }
  picks: Array<{
    contestant: {
      id: string
      name: string
      status: 'ACTIVE' | 'ELIMINATED' | 'WINNER'
    }
    draftOrder: number
  }>
}

async function fetchTeams(): Promise<Team[]> {
  const response = await fetch('/api/teams')
  if (!response.ok) {
    throw new Error('Failed to fetch teams')
  }
  return response.json()
}

export default function TeamsGrid() {
  const { data: teams, isLoading, error } = useQuery({
    queryKey: ['teams'],
    queryFn: fetchTeams,
  })

  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white shadow rounded-lg p-6">
            <div className="animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map((j) => (
                  <div key={j} className="h-3 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="text-center text-red-600">
          Failed to load teams
        </div>
      </div>
    )
  }

  const sortedTeams = teams?.sort((a, b) => b.totalScore - a.totalScore) || []

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {sortedTeams.map((team, index) => {
        const activeContestants = team.picks.filter(pick => pick.contestant.status === 'ACTIVE').length
        
        return (
          <div key={team.id} className="bg-white shadow rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  {team.name}
                </h3>
                <p className="text-sm text-gray-500">
                  Coach: {team.coach.name}
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center text-sm text-gray-500 mb-1">
                  <Trophy className="h-4 w-4 mr-1" />
                  Rank #{index + 1}
                </div>
                <div className="text-2xl font-bold text-indigo-600">
                  {team.totalScore}
                </div>
              </div>
            </div>

            <div className="mb-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Contestants Left:</span>
                <span className="font-medium text-gray-900">{activeContestants}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">
                Roster ({team.picks.length} contestants):
              </h4>
              {team.picks.length === 0 ? (
                <p className="text-sm text-gray-500 italic">
                  No contestants drafted yet
                </p>
              ) : (
                <ul className="space-y-1">
                  {team.picks
                    .sort((a, b) => a.draftOrder - b.draftOrder)
                    .map((pick) => (
                      <li key={pick.contestant.id} className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">
                          {pick.draftOrder}. {pick.contestant.name}
                        </span>
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium ${
                          pick.contestant.status === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                          pick.contestant.status === 'ELIMINATED' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {pick.contestant.status}
                        </span>
                      </li>
                    ))}
                </ul>
              )}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <Link
                href={`/team/${team.id}`}
                className="inline-flex items-center text-sm text-indigo-600 hover:text-indigo-500"
              >
                View Details
                <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </div>
          </div>
        )
      })}
    </div>
  )
}


