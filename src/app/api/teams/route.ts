import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get all teams with their picks and related data
    const teams = await prisma.team.findMany({
      include: {
        coach: true,
        picks: {
          include: {
            contestant: {
              include: {
                scores: {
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
      },
      orderBy: { totalScore: 'desc' }
    })
    
    return NextResponse.json(teams)
  } catch (error) {
    console.error('Error fetching teams:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


