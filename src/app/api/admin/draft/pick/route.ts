import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { contestantId } = await request.json()

    if (!contestantId) {
      return NextResponse.json({ error: 'Contestant ID is required' }, { status: 400 })
    }

    // Get the first league
    const league = await prisma.league.findFirst({
      include: {
        teams: {
          include: {
            picks: true
          }
        }
      }
    })

    if (!league) {
      return NextResponse.json({ error: 'League not found' }, { status: 404 })
    }

    if (league.draftDone) {
      return NextResponse.json({ error: 'Draft already completed' }, { status: 400 })
    }

    // Check if contestant is already drafted
    const existingPick = await prisma.pick.findFirst({
      where: {
        contestantId,
        team: {
          leagueId: league.id
        }
      }
    })

    if (existingPick) {
      return NextResponse.json({ error: 'Contestant already drafted' }, { status: 400 })
    }

    // Calculate draft order (snake draft)
    const totalPicks = league.teams.reduce((sum, team) => sum + team.picks.length, 0)
    const currentRound = Math.floor(totalPicks / 3)
    const positionInRound = totalPicks % 3
    
    let teamIndex: number
    if (currentRound % 2 === 0) {
      // Forward order
      teamIndex = positionInRound
    } else {
      // Reverse order (snake)
      teamIndex = 2 - positionInRound
    }

    const team = league.teams[teamIndex]
    if (!team) {
      return NextResponse.json({ error: 'Invalid team selection' }, { status: 400 })
    }

    // Create the pick
    await prisma.pick.create({
      data: {
        teamId: team.id,
        contestantId,
        draftOrder: totalPicks + 1
      }
    })

    // Check if draft is complete
    const totalContestants = await prisma.contestant.count({
      where: { leagueId: league.id }
    })

    if (totalPicks + 1 >= totalContestants) {
      await prisma.league.update({
        where: { id: league.id },
        data: { draftDone: true }
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error making pick:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


