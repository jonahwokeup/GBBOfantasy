import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

// Mock the Prisma client
vi.mock('@prisma/client', () => ({
  PrismaClient: vi.fn(() => ({
    episode: {
      findUnique: vi.fn(),
    },
    score: {
      deleteMany: vi.fn(),
      create: vi.fn(),
      aggregate: vi.fn(),
    },
    contestant: {
      update: vi.fn(),
    },
    team: {
      findMany: vi.fn(),
      update: vi.fn(),
    },
  })),
}))

import { applyEventsForEpisode, recalculateTeamTotals } from '../scoring'
import { PrismaClient } from '@prisma/client'

// Get the mocked instance
const mockPrisma = new PrismaClient() as any

describe('Scoring Engine', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('Star Baker scoring', () => {
    it('should award +5 points for Star Baker', async () => {
      const mockEpisode = {
        id: 'ep1',
        events: [
          {
            contestantId: 'contestant1',
            overridePoints: null,
            rule: { points: 5, label: 'Star Baker', code: 'STAR_BAKER' },
            contestant: {
              picks: [{ team: { leagueId: 'league1' }, teamId: 'team1' }]
            }
          }
        ],
        league: { id: 'league1' }
      }

      mockPrisma.episode.findUnique.mockResolvedValue(mockEpisode)
      mockPrisma.score.deleteMany.mockResolvedValue({ count: 0 })
      mockPrisma.score.create.mockResolvedValue({})
      mockPrisma.team.findMany.mockResolvedValue([])

      await applyEventsForEpisode('ep1')

      expect(mockPrisma.score.create).toHaveBeenCalledWith({
        data: {
          contestantId: 'contestant1',
          episodeId: 'ep1',
          teamId: 'team1',
          points: 5,
          reason: 'Star Baker',
        }
      })
    })
  })

  describe('Handshake scoring', () => {
    it('should award +7 points for Handshake', async () => {
      const mockEpisode = {
        id: 'ep1',
        events: [
          {
            contestantId: 'contestant1',
            overridePoints: null,
            rule: { points: 7, label: 'Handshake', code: 'HANDSHAKE' },
            contestant: {
              picks: [{ team: { leagueId: 'league1' }, teamId: 'team1' }]
            }
          }
        ],
        league: { id: 'league1' }
      }

      mockPrisma.episode.findUnique.mockResolvedValue(mockEpisode)
      mockPrisma.score.deleteMany.mockResolvedValue({ count: 0 })
      mockPrisma.score.create.mockResolvedValue({})
      mockPrisma.team.findMany.mockResolvedValue([])

      await applyEventsForEpisode('ep1')

      expect(mockPrisma.score.create).toHaveBeenCalledWith({
        data: {
          contestantId: 'contestant1',
          episodeId: 'ep1',
          teamId: 'team1',
          points: 7,
          reason: 'Handshake',
        }
      })
    })
  })

  describe('Technical challenge scoring', () => {
    it('should award +2 points for winning technical', async () => {
      const mockEpisode = {
        id: 'ep1',
        events: [
          {
            contestantId: 'contestant1',
            overridePoints: null,
            rule: { points: 2, label: 'Winning Technical', code: 'TECH_WIN' },
            contestant: {
              picks: [{ team: { leagueId: 'league1' }, teamId: 'team1' }]
            }
          }
        ],
        league: { id: 'league1' }
      }

      mockPrisma.episode.findUnique.mockResolvedValue(mockEpisode)
      mockPrisma.score.deleteMany.mockResolvedValue({ count: 0 })
      mockPrisma.score.create.mockResolvedValue({})
      mockPrisma.team.findMany.mockResolvedValue([])

      await applyEventsForEpisode('ep1')

      expect(mockPrisma.score.create).toHaveBeenCalledWith({
        data: {
          contestantId: 'contestant1',
          episodeId: 'ep1',
          teamId: 'team1',
          points: 2,
          reason: 'Winning Technical',
        }
      })
    })

    it('should award -2 points for losing technical', async () => {
      const mockEpisode = {
        id: 'ep1',
        events: [
          {
            contestantId: 'contestant1',
            overridePoints: null,
            rule: { points: -2, label: 'Losing Technical', code: 'TECH_LOSS' },
            contestant: {
              picks: [{ team: { leagueId: 'league1' }, teamId: 'team1' }]
            }
          }
        ],
        league: { id: 'league1' }
      }

      mockPrisma.episode.findUnique.mockResolvedValue(mockEpisode)
      mockPrisma.score.deleteMany.mockResolvedValue({ count: 0 })
      mockPrisma.score.create.mockResolvedValue({})
      mockPrisma.team.findMany.mockResolvedValue([])

      await applyEventsForEpisode('ep1')

      expect(mockPrisma.score.create).toHaveBeenCalledWith({
        data: {
          contestantId: 'contestant1',
          episodeId: 'ep1',
          teamId: 'team1',
          points: -2,
          reason: 'Losing Technical',
        }
      })
    })
  })

  describe('Elimination scoring', () => {
    it('should award episode number as points for elimination', async () => {
      const mockEpisode = {
        id: 'ep1',
        number: 3,
        events: [
          {
            contestantId: 'contestant1',
            overridePoints: 3, // Episode number
            rule: { points: 0, label: 'Episode Eliminated', code: 'ELIMINATED' },
            contestant: {
              picks: [{ team: { leagueId: 'league1' }, teamId: 'team1' }]
            }
          }
        ],
        league: { id: 'league1' }
      }

      mockPrisma.episode.findUnique.mockResolvedValue(mockEpisode)
      mockPrisma.score.deleteMany.mockResolvedValue({ count: 0 })
      mockPrisma.score.create.mockResolvedValue({})
      mockPrisma.contestant.update.mockResolvedValue({})
      mockPrisma.team.findMany.mockResolvedValue([])

      await applyEventsForEpisode('ep1')

      expect(mockPrisma.score.create).toHaveBeenCalledWith({
        data: {
          contestantId: 'contestant1',
          episodeId: 'ep1',
          teamId: 'team1',
          points: 3, // Should use overridePoints
          reason: 'Episode Eliminated',
        }
      })

      expect(mockPrisma.contestant.update).toHaveBeenCalledWith({
        where: { id: 'contestant1' },
        data: { status: 'ELIMINATED' }
      })
    })
  })

  describe('Overall Winner scoring', () => {
    it('should award +15 points for overall winner', async () => {
      const mockEpisode = {
        id: 'ep1',
        events: [
          {
            contestantId: 'contestant1',
            overridePoints: null,
            rule: { points: 15, label: 'Overall Winner', code: 'OVERALL_WINNER' },
            contestant: {
              picks: [{ team: { leagueId: 'league1' }, teamId: 'team1' }]
            }
          }
        ],
        league: { id: 'league1' }
      }

      mockPrisma.episode.findUnique.mockResolvedValue(mockEpisode)
      mockPrisma.score.deleteMany.mockResolvedValue({ count: 0 })
      mockPrisma.score.create.mockResolvedValue({})
      mockPrisma.contestant.update.mockResolvedValue({})
      mockPrisma.team.findMany.mockResolvedValue([])

      await applyEventsForEpisode('ep1')

      expect(mockPrisma.score.create).toHaveBeenCalledWith({
        data: {
          contestantId: 'contestant1',
          episodeId: 'ep1',
          teamId: 'team1',
          points: 15,
          reason: 'Overall Winner',
        }
      })

      expect(mockPrisma.contestant.update).toHaveBeenCalledWith({
        where: { id: 'contestant1' },
        data: { status: 'WINNER' }
      })
    })
  })

  describe('Multiple events in same episode', () => {
    it('should handle multiple events for the same contestant', async () => {
      const mockEpisode = {
        id: 'ep1',
        events: [
          {
            contestantId: 'contestant1',
            overridePoints: null,
            rule: { points: 5, label: 'Star Baker', code: 'STAR_BAKER' },
            contestant: {
              picks: [{ team: { leagueId: 'league1' }, teamId: 'team1' }]
            }
          },
          {
            contestantId: 'contestant1',
            overridePoints: null,
            rule: { points: 7, label: 'Handshake', code: 'HANDSHAKE' },
            contestant: {
              picks: [{ team: { leagueId: 'league1' }, teamId: 'team1' }]
            }
          }
        ],
        league: { id: 'league1' }
      }

      mockPrisma.episode.findUnique.mockResolvedValue(mockEpisode)
      mockPrisma.score.deleteMany.mockResolvedValue({ count: 0 })
      mockPrisma.score.create.mockResolvedValue({})
      mockPrisma.team.findMany.mockResolvedValue([])

      await applyEventsForEpisode('ep1')

      expect(mockPrisma.score.create).toHaveBeenCalledTimes(2)
      expect(mockPrisma.score.create).toHaveBeenNthCalledWith(1, {
        data: {
          contestantId: 'contestant1',
          episodeId: 'ep1',
          teamId: 'team1',
          points: 5,
          reason: 'Star Baker',
        }
      })
      expect(mockPrisma.score.create).toHaveBeenNthCalledWith(2, {
        data: {
          contestantId: 'contestant1',
          episodeId: 'ep1',
          teamId: 'team1',
          points: 7,
          reason: 'Handshake',
        }
      })
    })
  })

  describe('Team totals calculation', () => {
    it('should recalculate team totals correctly', async () => {
      const mockTeams = [
        { id: 'team1', totalScore: 0 },
        { id: 'team2', totalScore: 0 }
      ]

      mockPrisma.team.findMany.mockResolvedValue(mockTeams)
      mockPrisma.score.aggregate
        .mockResolvedValueOnce({ _sum: { points: 12 } }) // team1 total
        .mockResolvedValueOnce({ _sum: { points: 8 } })  // team2 total
      mockPrisma.team.update.mockResolvedValue({})

      await recalculateTeamTotals('league1')

      expect(mockPrisma.team.update).toHaveBeenCalledWith({
        where: { id: 'team1' },
        data: { totalScore: 12 }
      })
      expect(mockPrisma.team.update).toHaveBeenCalledWith({
        where: { id: 'team2' },
        data: { totalScore: 8 }
      })
    })
  })
})
