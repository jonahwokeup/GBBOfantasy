'use client'

import { useQuery } from '@tanstack/react-query'

interface TeamData {
  id: string
  name: string
  coach: {
    name: string
  }
  picks: Array<{
    contestant: {
      id: string
      name: string
      status: 'ACTIVE' | 'ELIMINATED' | 'WINNER'
      scores: Array<{
        points: number
        reason: string
        episodeId: string
      }>
    }
    draftOrder: number
  }>
  league: {
    episodes: Array<{
      id: string
      number: number
      isFinale: boolean
    }>
  }
}

async function fetchTeamData(): Promise<TeamData[]> {
  const response = await fetch('/api/teams')
  if (!response.ok) {
    throw new Error('Failed to fetch team data')
  }
  return response.json()
}

export default function TeamGrids() {
  const { data: teams, isLoading, error } = useQuery({
    queryKey: ['teams'],
    queryFn: fetchTeamData,
  })

  if (isLoading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white shadow rounded-lg p-6">
            <div className="animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map((j) => (
                  <div key={j} className="h-4 bg-gray-200 rounded"></div>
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
          Failed to load team data
        </div>
      </div>
    )
  }

  if (!teams || teams.length === 0) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="text-center text-gray-500">
          No teams found. The draft may not have been completed yet.
        </div>
      </div>
    )
  }

  const teamColors = [
    'bg-purple-100 border-purple-200',
    'bg-coral-100 border-coral-200',
    'bg-blue-100 border-blue-200',
  ]

  return (
    <div className="space-y-6">
      {teams.map((team, teamIndex) => {
        const episodes = team.league.episodes
        const sortedPicks = [...team.picks].sort((a, b) => a.draftOrder - b.draftOrder)
        
        return (
          <div key={team.id} className="bg-white shadow rounded-lg overflow-hidden">
            {/* Team Header */}
            <div className={`px-6 py-4 border-b ${teamColors[teamIndex % teamColors.length]}`}>
              <h3 className="text-lg font-semibold text-gray-900">
                {team.name}
              </h3>
              <p className="text-sm text-gray-600">Coach: {team.coach.name}</p>
            </div>

            {/* Team Grid */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contestant
                    </th>
                    {episodes.map((episode) => (
                      <th key={episode.id} className="px-2 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {episode.isFinale ? 'Finale' : `Ep ${episode.number}`}
                      </th>
                    ))}
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider bg-gray-800 text-white">
                      TOTAL
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {sortedPicks.map((pick) => {
                    const contestant = pick.contestant
                    const episodeScores = new Map()
                    
                    // Group scores by episode
                    contestant.scores.forEach(score => {
                      episodeScores.set(score.episodeId, score.points)
                    })

                    const totalPoints = contestant.scores.reduce((sum, score) => sum + score.points, 0)

                    return (
                      <tr key={contestant.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                          <div className="flex items-center">
                            <span className={`
                              inline-block w-2 h-2 rounded-full mr-2
                              ${contestant.status === 'ACTIVE' ? 'bg-green-400' : 
                                contestant.status === 'ELIMINATED' ? 'bg-red-400' : 'bg-yellow-400'}
                            `}></span>
                            {contestant.name}
                          </div>
                        </td>
                        {episodes.map((episode) => {
                          const points = episodeScores.get(episode.id) || 0
                          return (
                            <td key={episode.id} className="px-2 py-3 text-center text-sm text-gray-900 border-dotted border-gray-300">
                              {points !== 0 && (
                                <span className={`
                                  inline-flex items-center px-2 py-1 rounded text-xs font-medium
                                  ${points > 0 ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'}
                                `}>
                                  {points > 0 ? '+' : ''}{points}
                                </span>
                              )}
                            </td>
                          )
                        })}
                        <td className="px-4 py-3 text-center text-sm font-bold text-white bg-gray-800">
                          {totalPoints}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}
    </div>
  )
}


