import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params
    const data = await request.json()

    // Don't allow editing the ELIMINATED rule points as they're calculated dynamically
    const rule = await prisma.scoringRule.findUnique({
      where: { id }
    })

    if (rule?.code === 'ELIMINATED') {
      return NextResponse.json(
        { error: 'Cannot edit elimination rule points' },
        { status: 400 }
      )
    }

    const updatedRule = await prisma.scoringRule.update({
      where: { id },
      data: {
        points: data.points,
        label: data.label,
        notes: data.notes,
      }
    })

    return NextResponse.json(updatedRule)
  } catch (error) {
    console.error('Error updating scoring rule:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


