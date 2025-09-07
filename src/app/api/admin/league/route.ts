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

    // Get the first league (in a real app, you'd filter by user's league)
    const league = await prisma.league.findFirst({
      include: {
        teams: {
          include: {
            coach: true,
            picks: {
              include: {
                contestant: true
              },
              orderBy: { draftOrder: 'asc' }
            }
          }
        },
        contestants: {
          orderBy: { name: 'asc' }
        }
      }
    })

    if (!league) {
      return NextResponse.json({ error: 'League not found' }, { status: 404 })
    }
    
    return NextResponse.json(league)
  } catch (error) {
    console.error('Error fetching league data:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


