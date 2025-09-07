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

    const contestant = await prisma.contestant.update({
      where: { id },
      data: {
        name: data.name,
        status: data.status,
        headshotUrl: data.headshotUrl,
      }
    })

    return NextResponse.json(contestant)
  } catch (error) {
    console.error('Error updating contestant:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params

    // Check if contestant is already drafted
    const existingPick = await prisma.pick.findFirst({
      where: { contestantId: id }
    })

    if (existingPick) {
      return NextResponse.json(
        { error: 'Cannot delete contestant that has been drafted' },
        { status: 400 }
      )
    }

    await prisma.contestant.delete({
      where: { id }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting contestant:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}


