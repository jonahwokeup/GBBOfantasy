'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Trophy, Award, CheckCircle, XCircle, Hash, Crown, Save } from 'lucide-react'

interface ScoringRule {
  id: string
  code: string
  label: string
  points: number
  notes?: string
}

async function fetchScoringRules(): Promise<ScoringRule[]> {
  const response = await fetch('/api/admin/scoring-rules')
  if (!response.ok) {
    throw new Error('Failed to fetch scoring rules')
  }
  return response.json()
}

async function updateScoringRule(id: string, data: Partial<ScoringRule>): Promise<void> {
  const response = await fetch(`/api/admin/scoring-rules/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    throw new Error('Failed to update scoring rule')
  }
}

const ruleIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  STAR_BAKER: Trophy,
  HANDSHAKE: Award,
  TECH_WIN: CheckCircle,
  TECH_LOSS: XCircle,
  ELIMINATED: Hash,
  OVERALL_WINNER: Crown,
}

export default function RulesManager() {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingPoints, setEditingPoints] = useState<number>(0)
  const queryClient = useQueryClient()

  const { data: rules, isLoading, error } = useQuery({
    queryKey: ['admin-scoring-rules'],
    queryFn: fetchScoringRules,
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ScoringRule> }) =>
      updateScoringRule(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-scoring-rules'] })
      setEditingId(null)
    },
  })

  const handleEdit = (rule: ScoringRule) => {
    setEditingId(rule.id)
    setEditingPoints(rule.points)
  }

  const handleSave = () => {
    if (editingId) {
      updateMutation.mutate({
        id: editingId,
        data: { points: editingPoints }
      })
    }
  }

  const handleCancel = () => {
    setEditingId(null)
    setEditingPoints(0)
  }

  if (isLoading) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-12 bg-gray-200 rounded"></div>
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
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-medium text-gray-900">
          Scoring Rules ({rules?.length || 0})
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Edit point values for each scoring event. Note: Elimination points are automatically set to the episode number.
        </p>
      </div>
      
      <div className="divide-y divide-gray-200">
        {rules?.map((rule) => {
          const Icon = ruleIcons[rule.code] || Trophy
          const isEditing = editingId === rule.id
          const isEliminated = rule.code === 'ELIMINATED'
          
          return (
            <div key={rule.id} className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  <Icon className="h-6 w-6 text-gray-400" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-900">
                    {rule.label}
                  </h3>
                  {rule.notes && (
                    <p className="text-xs text-gray-500">
                      {rule.notes}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                {isEditing ? (
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      value={editingPoints}
                      onChange={(e) => setEditingPoints(parseInt(e.target.value) || 0)}
                      disabled={isEliminated}
                      className="w-20 px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
                    />
                    <button
                      onClick={handleSave}
                      disabled={updateMutation.isPending || isEliminated}
                      className="text-green-600 hover:text-green-700 disabled:opacity-50"
                    >
                      <Save className="h-4 w-4" />
                    </button>
                    <button
                      onClick={handleCancel}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-900">
                      {isEliminated ? 'Ep #' : `${rule.points > 0 ? '+' : ''}${rule.points}`}
                    </span>
                    {!isEliminated && (
                      <button
                        onClick={() => handleEdit(rule)}
                        className="text-indigo-600 hover:text-indigo-700 text-sm"
                      >
                        Edit
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}


