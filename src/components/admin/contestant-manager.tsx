'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Trophy, User, X, Save, Plus, Trash2 } from 'lucide-react'

interface Contestant {
  id: string
  name: string
  status: 'ACTIVE' | 'ELIMINATED' | 'WINNER'
  headshotUrl?: string
}

async function fetchContestants(): Promise<Contestant[]> {
  const response = await fetch('/api/admin/contestants')
  if (!response.ok) {
    throw new Error('Failed to fetch contestants')
  }
  return response.json()
}

async function updateContestant(id: string, data: Partial<Contestant>): Promise<void> {
  const response = await fetch(`/api/admin/contestants/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    throw new Error('Failed to update contestant')
  }
}

async function createContestant(data: { name: string }): Promise<void> {
  const response = await fetch('/api/admin/contestants', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  if (!response.ok) {
    throw new Error('Failed to create contestant')
  }
}

async function deleteContestant(id: string): Promise<void> {
  const response = await fetch(`/api/admin/contestants/${id}`, {
    method: 'DELETE',
  })
  if (!response.ok) {
    throw new Error('Failed to delete contestant')
  }
}

export default function ContestantManager() {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const [newContestantName, setNewContestantName] = useState('')
  const queryClient = useQueryClient()

  const { data: contestants, isLoading, error } = useQuery({
    queryKey: ['admin-contestants'],
    queryFn: fetchContestants,
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Contestant> }) =>
      updateContestant(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contestants'] })
      setEditingId(null)
    },
  })

  const createMutation = useMutation({
    mutationFn: createContestant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contestants'] })
      setNewContestantName('')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteContestant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contestants'] })
    },
  })

  const handleEdit = (contestant: Contestant) => {
    setEditingId(contestant.id)
    setEditingName(contestant.name)
  }

  const handleSave = () => {
    if (editingId && editingName.trim()) {
      updateMutation.mutate({
        id: editingId,
        data: { name: editingName.trim() }
      })
    }
  }

  const handleCancel = () => {
    setEditingId(null)
    setEditingName('')
  }

  const handleCreate = () => {
    if (newContestantName.trim()) {
      createMutation.mutate({ name: newContestantName.trim() })
    }
  }

  const handleStatusChange = (id: string, status: 'ACTIVE' | 'ELIMINATED' | 'WINNER') => {
    updateMutation.mutate({ id, data: { status } })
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

  if (isLoading) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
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
          Failed to load contestants
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Add New Contestant */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Add New Contestant</h2>
        <div className="flex space-x-3">
          <input
            type="text"
            value={newContestantName}
            onChange={(e) => setNewContestantName(e.target.value)}
            placeholder="Contestant name"
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
          <button
            onClick={handleCreate}
            disabled={!newContestantName.trim() || createMutation.isPending}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4 mr-2" />
            {createMutation.isPending ? 'Adding...' : 'Add'}
          </button>
        </div>
      </div>

      {/* Contestants List */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Contestants ({contestants?.length || 0})
          </h2>
        </div>
        <div className="divide-y divide-gray-200">
          {contestants?.map((contestant) => (
            <div key={contestant.id} className="px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {getStatusIcon(contestant.status)}
                {editingId === contestant.id ? (
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      onClick={handleSave}
                      disabled={updateMutation.isPending}
                      className="text-green-600 hover:text-green-700"
                    >
                      <Save className="h-4 w-4" />
                    </button>
                    <button
                      onClick={handleCancel}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center space-x-3">
                    <span className="text-sm font-medium text-gray-900">
                      {contestant.name}
                    </span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(contestant.status)}`}>
                      {contestant.status}
                    </span>
                  </div>
                )}
              </div>
              
              <div className="flex items-center space-x-2">
                {editingId !== contestant.id && (
                  <>
                    <select
                      value={contestant.status}
                      onChange={(e) => handleStatusChange(contestant.id, e.target.value as 'ACTIVE' | 'ELIMINATED')}
                      className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="ELIMINATED">Eliminated</option>
                      <option value="WINNER">Winner</option>
                    </select>
                    <button
                      onClick={() => handleEdit(contestant)}
                      className="text-indigo-600 hover:text-indigo-700 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteMutation.mutate(contestant.id)}
                      disabled={deleteMutation.isPending}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}


