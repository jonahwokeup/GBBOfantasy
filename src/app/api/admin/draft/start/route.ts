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

    // Get the first league
    const league = await prisma.league.findFirst({
      include: {
        teams: true,
        contestants: true
      }
    })

    if (!league) {
      return NextResponse.json({ error: 'League not found' }, { status: 404 })
    }

    if (league.draftDone) {
      return NextResponse.json({ error: 'Draft already completed' }, { status: 400 })
    }

    // Clear any existing picks
    await prisma.pick.deleteMany({
      where: {
        team: {
          leagueId: league.id
        }
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error starting draft:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


