import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get all contestants
    const contestants = await prisma.contestant.findMany({
      orderBy: { name: 'asc' }
    })
    
    return NextResponse.json(contestants)
  } catch (error) {
    console.error('Error fetching contestants:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { name } = await request.json()

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    // Get the first league
    const league = await prisma.league.findFirst()
    if (!league) {
      return NextResponse.json({ error: 'League not found' }, { status: 404 })
    }

    const contestant = await prisma.contestant.create({
      data: {
        name,
        leagueId: league.id,
      }
    })

    return NextResponse.json(contestant)
  } catch (error) {
    console.error('Error creating contestant:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
