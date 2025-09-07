'use client'

import { useQuery } from '@tanstack/react-query'
import { Trophy, User, X } from 'lucide-react'

interface Contestant {
  id: string
  name: string
  status: 'ACTIVE' | 'ELIMINATED' | 'WINNER'
  scores: Array<{
    points: number
    reason: string
  }>
}

async function fetchContestants(): Promise<Contestant[]> {
  const response = await fetch('/api/contestants')
  if (!response.ok) {
    throw new Error('Failed to fetch contestants')
  }
  return response.json()
}

export default function ContestantsGrid() {
  const { data: contestants, isLoading, error } = useQuery({
    queryKey: ['contestants'],
    queryFn: fetchContestants,
  })

  if (isLoading) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="animate-pulse">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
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
          Failed to load contestants
        </div>
      </div>
    )
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'WINNER':
        return <Trophy className="h-4 w-4 text-yellow-500" />
      case 'ELIMINATED':
        return <X className="h-4 w-4 text-red-500" />
      default:
        return <User className="h-4 w-4 text-green-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'WINNER':
        return 'bg-yellow-100 text-yellow-800'
      case 'ELIMINATED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-green-100 text-green-800'
    }
  }

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {contestants?.map((contestant) => {
          const totalPoints = contestant.scores.reduce((sum, score) => sum + score.points, 0)
          
          return (
            <div
              key={contestant.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  {getStatusIcon(contestant.status)}
                </div>
                <h3 className="text-sm font-medium text-gray-900 mb-2">
                  {contestant.name}
                </h3>
                <div className="space-y-1">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(contestant.status)}`}>
                    {contestant.status}
                  </span>
                  <div className="text-xs text-gray-500">
                    Total: {totalPoints} pts
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}


