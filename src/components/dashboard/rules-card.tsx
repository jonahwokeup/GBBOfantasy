'use client'

import { useQuery } from '@tanstack/react-query'
import { Trophy, Award, CheckCircle, XCircle, Hash, Crown } from 'lucide-react'

interface ScoringRule {
  id: string
  code: string
  label: string
  points: number
  notes?: string
}

async function fetchScoringRules(): Promise<ScoringRule[]> {
  const response = await fetch('/api/scoring-rules')
  if (!response.ok) {
    throw new Error('Failed to fetch scoring rules')
  }
  return response.json()
}

const ruleIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  STAR_BAKER: Trophy,
  HANDSHAKE: Award,
  TECH_WIN: CheckCircle,
  TECH_LOSS: XCircle,
  ELIMINATED: Hash,
  OVERALL_WINNER: Crown,
}

export default function RulesCard() {
  const { data: rules, isLoading, error } = useQuery({
    queryKey: ['scoring-rules'],
    queryFn: fetchScoringRules,
  })

  if (isLoading) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex items-center space-x-3">
                <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="h-4 bg-gray-200 rounded w-16"></div>
              </div>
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
          Failed to load scoring rules
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-4 border-b border-gray-200 bg-yellow-50">
        <h2 className="text-lg font-medium text-gray-900 flex items-center">
          <Trophy className="h-5 w-5 mr-2 text-yellow-600" />
          Scoring Rules
        </h2>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rules?.map((rule) => {
            const Icon = ruleIcons[rule.code] || Trophy
            const isPositive = rule.points > 0
            const isNegative = rule.points < 0
            const isSpecial = rule.code === 'ELIMINATED'

            return (
              <div key={rule.id} className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50">
                <div className={`
                  flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                  ${isPositive ? 'bg-green-100 text-green-600' :
                    isNegative ? 'bg-red-100 text-red-600' :
                    isSpecial ? 'bg-gray-100 text-gray-600' :
                    'bg-blue-100 text-blue-600'}
                `}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {rule.label}
                  </p>
                  {rule.notes && (
                    <p className="text-xs text-gray-500 truncate">
                      {rule.notes}
                    </p>
                  )}
                </div>
                <div className="flex-shrink-0">
                  <span className={`
                    inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                    ${isPositive ? 'bg-green-100 text-green-800' :
                      isNegative ? 'bg-red-100 text-red-800' :
                      isSpecial ? 'bg-gray-100 text-gray-800' :
                      'bg-blue-100 text-blue-800'}
                  `}>
                    {isSpecial ? 'Ep #' : `${rule.points > 0 ? '+' : ''}${rule.points}`}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}


