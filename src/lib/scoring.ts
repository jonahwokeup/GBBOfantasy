import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/**
 * Apply events for a specific episode and recalculate all scores
 */
export async function applyEventsForEpisode(episodeId: string) {
  // Get the episode with all related data
  const episode = await prisma.episode.findUnique({
    where: { id: episodeId },
    include: {
      events: {
        include: {
          contestant: {
            include: {
              picks: {
                include: {
                  team: true
                }
              }
            }
          },
          rule: true
        }
      },
      league: {
        include: {
          teams: true
        }
      }
    }
  })

  if (!episode) {
    throw new Error(`Episode ${episodeId} not found`)
  }

  // Delete existing scores for this episode
  await prisma.score.deleteMany({
    where: { episodeId }
  })

  // Process each event and create score records
  for (const event of episode.events) {
    const points = event.overridePoints ?? event.rule.points
    
    // Find the team that owns this contestant
    const pick = event.contestant.picks.find(p => p.team.leagueId === episode.leagueId)
    if (!pick) {
      console.warn(`No team found for contestant ${event.contestant.name} in league ${episode.leagueId}`)
      continue
    }

    // Create score record
    await prisma.score.create({
      data: {
        contestantId: event.contestantId,
        episodeId: event.episodeId,
        teamId: pick.teamId,
        points,
        reason: event.rule.label,
      }
    })

    // Update contestant status if needed
    if (event.rule.code === 'ELIMINATED') {
      await prisma.contestant.update({
        where: { id: event.contestantId },
        data: { status: 'ELIMINATED' }
      })
    } else if (event.rule.code === 'OVERALL_WINNER') {
      await prisma.contestant.update({
        where: { id: event.contestantId },
        data: { status: 'WINNER' }
      })
    }
  }

  // Recalculate team totals
  await recalculateTeamTotals(episode.leagueId)
}

/**
 * Recalculate total scores for all teams in a league
 */
export async function recalculateTeamTotals(leagueId: string) {
  const teams = await prisma.team.findMany({
    where: { leagueId }
  })

  for (const team of teams) {
    const totalScore = await prisma.score.aggregate({
      where: { teamId: team.id },
      _sum: { points: true }
    })

    await prisma.team.update({
      where: { id: team.id },
      data: { totalScore: totalScore._sum.points || 0 }
    })
  }
}

/**
 * Recalculate all scores from scratch (admin maintenance action)
 */
export async function recalcAll(leagueId: string) {
  // Get all episodes for the league
  const episodes = await prisma.episode.findMany({
    where: { leagueId },
    orderBy: { number: 'asc' }
  })

  // Process each episode
  for (const episode of episodes) {
    await applyEventsForEpisode(episode.id)
  }
}

/**
 * Get team standings with contestant counts
 */
export async function getTeamStandings(leagueId: string) {
  const teams = await prisma.team.findMany({
    where: { leagueId },
    include: {
      coach: true,
      picks: {
        include: {
          contestant: true
        }
      }
    },
    orderBy: { totalScore: 'desc' }
  })

  return teams.map((team, index) => ({
    rank: index + 1,
    team,
    contestantsLeft: team.picks.filter(pick => pick.contestant.status === 'ACTIVE').length,
    totalScore: team.totalScore
  }))
}

/**
 * Get detailed team data with episode-by-episode scores
 */
export async function getTeamDetails(teamId: string) {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    include: {
      coach: true,
      picks: {
        include: {
          contestant: {
            include: {
              scores: {
                include: {
                  contestant: true
                },
                orderBy: { createdAt: 'asc' }
              }
            }
          }
        },
        orderBy: { draftOrder: 'asc' }
      },
      league: {
        include: {
          episodes: {
            orderBy: { number: 'asc' }
          }
        }
      }
    }
  })

  if (!team) {
    throw new Error(`Team ${teamId} not found`)
  }

  return team
}


