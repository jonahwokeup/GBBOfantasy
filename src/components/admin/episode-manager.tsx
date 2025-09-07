'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Calendar, Lock, Unlock, Save, AlertCircle } from 'lucide-react'

interface Episode {
  id: string
  number: number
  isFinale: boolean
  locked: boolean
  events: Array<{
    id: string
    contestant: {
      id: string
      name: string
    }
    rule: {
      code: string
      label: string
      points: number
    }
    overridePoints?: number
  }>
}

interface Contestant {
  id: string
  name: string
  status: 'ACTIVE' | 'ELIMINATED' | 'WINNER'
}

interface ScoringRule {
  id: string
  code: string
  label: string
  points: number
}

async function fetchEpisodes(): Promise<Episode[]> {
  const response = await fetch('/api/admin/episodes')
  if (!response.ok) {
    throw new Error('Failed to fetch episodes')
  }
  return response.json()
}

async function fetchContestants(): Promise<Contestant[]> {
  const response = await fetch('/api/admin/contestants')
  if (!response.ok) {
    throw new Error('Failed to fetch contestants')
  }
  return response.json()
}

async function fetchScoringRules(): Promise<ScoringRule[]> {
  const response = await fetch('/api/admin/scoring-rules')
  if (!response.ok) {
    throw new Error('Failed to fetch scoring rules')
  }
  return response.json()
}

async function saveEpisodeEvents(episodeId: string, events: { contestantId: string; ruleId: string; overridePoints?: number }[]): Promise<void> {
  const response = await fetch(`/api/admin/episodes/${episodeId}/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ events }),
  })
  if (!response.ok) {
    throw new Error('Failed to save episode events')
  }
}

async function lockEpisode(episodeId: string): Promise<void> {
  const response = await fetch(`/api/admin/episodes/${episodeId}/lock`, {
    method: 'POST',
  })
  if (!response.ok) {
    throw new Error('Failed to lock episode')
  }
}

export default function EpisodeManager() {
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null)
  const [selectedEvents, setSelectedEvents] = useState<Record<string, string[]>>({})
  const queryClient = useQueryClient()

  const { data: episodes, isLoading: episodesLoading } = useQuery({
    queryKey: ['admin-episodes'],
    queryFn: fetchEpisodes,
  })

  const { data: contestants, isLoading: contestantsLoading } = useQuery({
    queryKey: ['admin-contestants'],
    queryFn: fetchContestants,
  })

  const { data: scoringRules, isLoading: rulesLoading } = useQuery({
    queryKey: ['admin-scoring-rules'],
    queryFn: fetchScoringRules,
  })

  const saveEventsMutation = useMutation({
    mutationFn: ({ episodeId, events }: { episodeId: string; events: { contestantId: string; ruleId: string; overridePoints?: number }[] }) =>
      saveEpisodeEvents(episodeId, events),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-episodes'] })
    },
  })

  const lockEpisodeMutation = useMutation({
    mutationFn: lockEpisode,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-episodes'] })
    },
  })

  const handleEventChange = (ruleCode: string, contestantIds: string[]) => {
    setSelectedEvents(prev => ({
      ...prev,
      [ruleCode]: contestantIds
    }))
  }

  const handleSave = () => {
    if (!selectedEpisode) return

    const events = Object.entries(selectedEvents).flatMap(([ruleCode, contestantIds]) =>
      contestantIds.map(contestantId => {
        const rule = scoringRules?.find(r => r.code === ruleCode)
        if (!rule) return null

        return {
          contestantId,
          ruleId: rule.id,
          overridePoints: ruleCode === 'ELIMINATED' ? selectedEpisode.number : undefined
        }
      }).filter(Boolean)
    )

    saveEventsMutation.mutate({ episodeId: selectedEpisode.id, events })
  }

  const handleLock = () => {
    if (!selectedEpisode) return
    lockEpisodeMutation.mutate(selectedEpisode.id)
  }

  if (episodesLoading || contestantsLoading || rulesLoading) {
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

  return (
    <div className="space-y-6">
      {/* Episode Selection */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
          <Calendar className="h-5 w-5 mr-2" />
          Select Episode
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {episodes?.map((episode) => (
            <button
              key={episode.id}
              onClick={() => setSelectedEpisode(episode)}
              className={`p-3 text-sm font-medium rounded-md border transition-colors ${
                selectedEpisode?.id === episode.id
                  ? 'bg-indigo-100 border-indigo-500 text-indigo-700'
                  : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span>{episode.isFinale ? 'Finale' : `Ep ${episode.number}`}</span>
                {episode.locked && <Lock className="h-4 w-4" />}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Event Entry */}
      {selectedEpisode && (
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-medium text-gray-900">
              {selectedEpisode.isFinale ? 'Finale' : `Episode ${selectedEpisode.number}`} Events
            </h2>
            <div className="flex space-x-3">
              <button
                onClick={handleSave}
                disabled={saveEventsMutation.isPending || selectedEpisode.locked}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
              >
                <Save className="h-4 w-4 mr-2" />
                {saveEventsMutation.isPending ? 'Saving...' : 'Save Events'}
              </button>
              {!selectedEpisode.locked && (
                <button
                  onClick={handleLock}
                  disabled={lockEpisodeMutation.isPending}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  <Lock className="h-4 w-4 mr-2" />
                  {lockEpisodeMutation.isPending ? 'Locking...' : 'Lock Episode'}
                </button>
              )}
            </div>
          </div>

          {selectedEpisode.locked && (
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <div className="flex items-center">
                <AlertCircle className="h-4 w-4 text-yellow-400 mr-2" />
                <span className="text-sm text-yellow-700">
                  This episode is locked and cannot be edited.
                </span>
              </div>
            </div>
          )}

          <div className="space-y-6">
            {scoringRules?.map((rule) => (
              <div key={rule.id} className="border border-gray-200 rounded-lg p-4">
                <h3 className="text-sm font-medium text-gray-900 mb-3">
                  {rule.label} ({rule.points > 0 ? '+' : ''}{rule.points} points)
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {contestants?.map((contestant) => {
                    const isSelected = selectedEvents[rule.code]?.includes(contestant.id) || false
                    return (
                      <label
                        key={contestant.id}
                        className={`flex items-center p-2 text-sm rounded-md border cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-indigo-100 border-indigo-500 text-indigo-700'
                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                        } ${selectedEpisode.locked ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            if (selectedEpisode.locked) return
                            const current = selectedEvents[rule.code] || []
                            const updated = e.target.checked
                              ? [...current, contestant.id]
                              : current.filter(id => id !== contestant.id)
                            handleEventChange(rule.code, updated)
                          }}
                          disabled={selectedEpisode.locked}
                          className="sr-only"
                        />
                        <span className="truncate">{contestant.name}</span>
                      </label>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}


