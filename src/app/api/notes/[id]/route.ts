import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const note = await db.note.findUnique({
      where: { id: params.id },
      include: {
        tags: {
          include: {
            tag: true
          }
        },
        author: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    })

    if (!note) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 })
    }

    const formattedNote = {
      ...note,
      tags: note.tags.map(nt => nt.tag.name)
    }

    return NextResponse.json(formattedNote)
  } catch (error) {
    console.error('Error fetching note:', error)
    return NextResponse.json({ error: 'Failed to fetch note' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { title, content, category, tags } = body

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    // Get existing note
    const existingNote = await db.note.findUnique({
      where: { id: params.id },
      include: { tags: true }
    })

    if (!existingNote) {
      return NextResponse.json({ error: 'Note not found' }, { status: 404 })
    }

    // Update note
    const note = await db.note.update({
      where: { id: params.id },
      data: {
        title,
        content,
        category,
        updatedAt: new Date(),
        tags: {
          deleteMany: {},
          create: await Promise.all(
            (tags || []).map(async (tagName: string) => {
              // Find or create tag
              let tag = await db.tag.findUnique({
                where: { name: tagName }
              })

              if (!tag) {
                tag = await db.tag.create({
                  data: {
                    name: tagName,
                    color: `bg-${['blue', 'green', 'purple', 'orange', 'pink', 'yellow'][Math.floor(Math.random() * 6)]}-500`
                  }
                })
              }

              return {
                tag: {
                  connect: { id: tag.id }
                }
              }
            })
          )
        }
      },
      include: {
        tags: {
          include: {
            tag: true
          }
        }
      }
    })

    const formattedNote = {
      ...note,
      tags: note.tags.map(nt => nt.tag.name)
    }

    return NextResponse.json(formattedNote)
  } catch (error) {
    console.error('Error updating note:', error)
    return NextResponse.json({ error: 'Failed to update note' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.note.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Note deleted successfully' })
  } catch (error) {
    console.error('Error deleting note:', error)
    return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 })
  }
}