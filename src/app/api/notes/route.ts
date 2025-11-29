import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const category = searchParams.get('category')
    const tags = searchParams.get('tags')?.split(',')
    const sortBy = searchParams.get('sortBy') || 'updatedAt'
    const userId = searchParams.get('userId') || 'default-user'

    const where: any = {
      authorId: userId
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { content: { contains: search } }
      ]
    }

    if (category && category !== 'all') {
      where.category = category
    }

    if (tags && tags.length > 0) {
      where.tags = {
        some: {
          tag: {
            name: {
              in: tags
            }
          }
        }
      }
    }

    const notes = await db.note.findMany({
      where,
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
      },
      orderBy: {
        [sortBy]: 'desc'
      }
    })

    const formattedNotes = notes.map(note => ({
      ...note,
      tags: note.tags.map(nt => nt.tag.name)
    }))

    return NextResponse.json(formattedNotes)
  } catch (error) {
    console.error('Error fetching notes:', error)
    return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, content, category, tags, userId = 'default-user' } = body

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    // Create or find user
    let user = await db.user.findUnique({
      where: { id: userId }
    })

    if (!user) {
      user = await db.user.create({
        data: {
          id: userId,
          email: `${userId}@example.com`,
          name: `User ${userId}`
        }
      })
    }

    // Create note
    const note = await db.note.create({
      data: {
        title,
        content,
        category,
        authorId: user.id,
        tags: {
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

    return NextResponse.json(formattedNote, { status: 201 })
  } catch (error) {
    console.error('Error creating note:', error)
    return NextResponse.json({ error: 'Failed to create note' }, { status: 500 })
  }
}