import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'
import { applyEventsForEpisode } from '@/lib/scoring'

const prisma = new PrismaClient()

export async function POST(
  request: NextRequest,
  { params }: { params: { episodeId: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { events } = await request.json()
    const { episodeId } = params

    // Check if episode is locked
    const episode = await prisma.episode.findUnique({
      where: { id: episodeId }
    })

    if (!episode) {
      return NextResponse.json({ error: 'Episode not found' }, { status: 404 })
    }

    if (episode.locked) {
      return NextResponse.json({ error: 'Episode is locked' }, { status: 400 })
    }

    // Delete existing events for this episode
    await prisma.event.deleteMany({
      where: { episodeId }
    })

    // Create new events
    if (events && events.length > 0) {
      await prisma.event.createMany({
        data: events.map((event: { contestantId: string; ruleId: string; overridePoints?: number }) => ({
          episodeId,
          contestantId: event.contestantId,
          ruleId: event.ruleId,
          overridePoints: event.overridePoints,
          createdById: session.user.id
        }))
      })
    }

    // Apply scoring
    await applyEventsForEpisode(episodeId)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error saving episode events:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


