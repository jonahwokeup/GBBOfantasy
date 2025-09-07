'use client'

import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Users, Shuffle, CheckCircle, AlertCircle } from 'lucide-react'

interface Team {
  id: string
  name: string
  coach: {
    name: string
  }
  picks: Array<{
    contestant: {
      id: string
      name: string
    }
    draftOrder: number
  }>
}

interface Contestant {
  id: string
  name: string
  status: 'ACTIVE' | 'ELIMINATED' | 'WINNER'
}

interface League {
  id: string
  name: string
  draftDone: boolean
  teams: Team[]
  contestants: Contestant[]
}

async function fetchLeagueData(): Promise<League> {
  const response = await fetch('/api/admin/league')
  if (!response.ok) {
    throw new Error('Failed to fetch league data')
  }
  return response.json()
}

async function startDraft(): Promise<void> {
  const response = await fetch('/api/admin/draft/start', {
    method: 'POST',
  })
  if (!response.ok) {
    throw new Error('Failed to start draft')
  }
}

async function makePick(contestantId: string): Promise<void> {
  const response = await fetch('/api/admin/draft/pick', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ contestantId }),
  })
  if (!response.ok) {
    throw new Error('Failed to make pick')
  }
}

export default function DraftManager() {
  const [currentPick, setCurrentPick] = useState(0)
  const [draftOrder, setDraftOrder] = useState<string[]>([])
  const queryClient = useQueryClient()

  const { data: league, isLoading, error } = useQuery({
    queryKey: ['league'],
    queryFn: fetchLeagueData,
  })

  const startDraftMutation = useMutation({
    mutationFn: startDraft,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['league'] })
    },
  })

  const makePickMutation = useMutation({
    mutationFn: makePick,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['league'] })
      setCurrentPick(prev => prev + 1)
    },
  })

  useEffect(() => {
    if (league && !league.draftDone) {
      // Generate snake draft order: 1, 2, 3, 3, 2, 1, 1, 2, 3, etc.
      const teamIds = league.teams.map(team => team.id)
      const order: string[] = []
      
      for (let round = 0; round < Math.ceil(league.contestants.length / 3); round++) {
        if (round % 2 === 0) {
          // Forward order
          order.push(...teamIds)
        } else {
          // Reverse order (snake)
          order.push(...teamIds.reverse())
        }
      }
      
      setDraftOrder(order)
    }
  }, [league])

  if (isLoading) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-4 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="text-center text-red-600">
          Failed to load league data
        </div>
      </div>
    )
  }

  if (!league) {
    return null
  }

  const availableContestants = league.contestants.filter(
    contestant => !league.teams.some(team => 
      team.picks.some(pick => pick.contestant.id === contestant.id)
    )
  )

  const currentTeam = draftOrder[currentPick] ? 
    league.teams.find(team => team.id === draftOrder[currentPick]) : null

  const isDraftComplete = currentPick >= league.contestants.length

  return (
    <div className="space-y-6">
      {/* Draft Status */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-medium text-gray-900 flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Draft Status
            </h2>
            {league.draftDone ? (
              <p className="mt-1 text-sm text-green-600 flex items-center">
                <CheckCircle className="h-4 w-4 mr-1" />
                Draft completed
              </p>
            ) : (
              <p className="mt-1 text-sm text-gray-500">
                Pick {currentPick + 1} of {league.contestants.length}
              </p>
            )}
          </div>
          
          {!league.draftDone && !isDraftComplete && (
            <button
              onClick={() => startDraftMutation.mutate()}
              disabled={startDraftMutation.isPending}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
            >
              <Shuffle className="h-4 w-4 mr-2" />
              {startDraftMutation.isPending ? 'Starting...' : 'Start Draft'}
            </button>
          )}
        </div>
      </div>

      {/* Current Pick */}
      {!league.draftDone && currentTeam && !isDraftComplete && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-blue-900 mb-4">
            Current Pick: {currentTeam.name}
          </h3>
          <p className="text-sm text-blue-700 mb-4">
            Coach: {currentTeam.coach.name}
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {availableContestants.map((contestant) => (
              <button
                key={contestant.id}
                onClick={() => makePickMutation.mutate(contestant.id)}
                disabled={makePickMutation.isPending}
                className="p-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 hover:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {contestant.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Draft Complete */}
      {isDraftComplete && !league.draftDone && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
            <h3 className="text-lg font-medium text-green-900">
              Draft Complete!
            </h3>
          </div>
          <p className="mt-1 text-sm text-green-700">
            All contestants have been drafted. The draft is now locked.
          </p>
        </div>
      )}

      {/* Team Rosters */}
      <div className="grid gap-6 md:grid-cols-3">
        {league.teams.map((team) => (
          <div key={team.id} className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {team.name}
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Coach: {team.coach.name}
            </p>
            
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
                      <li key={pick.contestant.id} className="text-sm text-gray-600">
                        {pick.draftOrder}. {pick.contestant.name}
                      </li>
                    ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}


