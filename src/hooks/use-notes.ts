import { useState, useEffect } from 'react'

interface Note {
  id: string
  title: string
  content: string
  tags: string[]
  createdAt: string
  updatedAt: string
  category?: string
}

interface Tag {
  id: string
  name: string
  color: string
  count: number
}

interface ApiResponse<T> {
  data?: T
  error?: string
  success: boolean
}

const API_BASE = '/api'
const USER_ID = 'default-user'

export function useNotes(filters: {
  searchQuery: string
  selectedTags: string[]
  selectedCategory: string
  sortBy: string
}) {
  const [notes, setNotes] = useState<Note[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [newNote, setNewNote] = useState({
    title: '',
    content: '',
    tags: [] as string[],
    category: ''
  })
  const [editingNote, setEditingNote] = useState<any>(null)

  const fetchNotes = async (filters?: {
    search?: string
    category?: string
    tags?: string[]
    sortBy?: string
  }) => {
    try {
      setLoading(true)
      const params = new URLSearchParams({ userId: USER_ID })
      
      if (filters?.search) params.append('search', filters.search)
      if (filters?.category && filters.category !== 'all') params.append('category', filters.category)
      if (filters?.tags && filters.tags.length > 0) params.append('tags', filters.tags.join(','))
      if (filters?.sortBy) params.append('sortBy', filters.sortBy)

      const response = await fetch(`${API_BASE}/notes?${params}`)
      if (!response.ok) throw new Error('Failed to fetch notes')
      
      const data = await response.json()
      setNotes(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  const fetchTags = async () => {
    try {
      const response = await fetch(`${API_BASE}/tags?userId=${USER_ID}`)
      if (!response.ok) throw new Error('Failed to fetch tags')
      
      const data = await response.json()
      setTags(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    }
  }

  const createNote = async (noteData: {
    title: string
    content: string
    tags: string[]
    category?: string
  }): Promise<ApiResponse<Note>> => {
    try {
      const response = await fetch(`${API_BASE}/notes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...noteData, userId: USER_ID }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        return { success: false, error: errorData.error || 'Failed to create note' }
      }

      const newNote = await response.json()
      setNotes(prev => [newNote, ...prev])
      await fetchTags() // Refresh tags to get updated counts
      
      return { success: true, data: newNote }
    } catch (err) {
      return { 
        success: false, 
        error: err instanceof Error ? err.message : 'Unknown error' 
      }
    }
  }

  const updateNote = async (id: string, noteData: {
    title: string
    content: string
    tags: string[]
    category?: string
  }): Promise<ApiResponse<Note>> => {
    try {
      const response = await fetch(`${API_BASE}/notes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(noteData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        return { success: false, error: errorData.error || 'Failed to update note' }
      }

      const updatedNote = await response.json()
      setNotes(prev => prev.map(note => 
        note.id === id ? updatedNote : note
      ))
      await fetchTags() // Refresh tags to get updated counts
      
      return { success: true, data: updatedNote }
    } catch (err) {
      return { 
        success: false, 
        error: err instanceof Error ? err.message : 'Unknown error' 
      }
    }
  }

  const deleteNote = async (id: string): Promise<ApiResponse<void>> => {
    try {
      const response = await fetch(`${API_BASE}/notes/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json()
        return { success: false, error: errorData.error || 'Failed to delete note' }
      }

      setNotes(prev => prev.filter(note => note.id !== id))
      await fetchTags() // Refresh tags to get updated counts
      
      return { success: true }
    } catch (err) {
      return { 
        success: false, 
        error: err instanceof Error ? err.message : 'Unknown error' 
      }
    }
  }

  const createTag = async (name: string, color?: string): Promise<ApiResponse<Tag>> => {
    try {
      const response = await fetch(`${API_BASE}/tags`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, color, userId: USER_ID }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        return { success: false, error: errorData.error || 'Failed to create tag' }
      }

      const newTag = await response.json()
      setTags(prev => [...prev, newTag])
      
      return { success: true, data: newTag }
    } catch (err) {
      return { 
        success: false, 
        error: err instanceof Error ? err.message : 'Unknown error' 
      }
    }
  }

  const addTagToNote = (noteId: string, tagName: string) => {
    if (noteId === 'new') {
      setNewNote(prev => 
        prev.tags.includes(tagName) 
          ? prev 
          : { ...prev, tags: [...prev.tags, tagName] }
      )
    } else {
      setEditingNote(prev => 
        !prev || prev.tags.includes(tagName)
          ? prev
          : { ...prev, tags: [...prev.tags, tagName] }
      )
    }
  }

  const removeTagFromNote = (noteId: string, tagName: string) => {
    if (noteId === 'new') {
      setNewNote(prev => ({ 
        ...prev, 
        tags: prev.tags.filter(t => t !== tagName) 
      }))
    } else {
      setEditingNote(prev => 
        !prev 
          ? null 
          : { ...prev, tags: prev.tags.filter(t => t !== tagName) }
      )
    }
  }

  useEffect(() => {
    fetchNotes()
    fetchTags()
  }, [])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchNotes({
        search: filters.searchQuery,
        category: filters.selectedCategory,
        tags: filters.selectedTags,
        sortBy: filters.sortBy
      })
    }, 300) // Debounce search

    return () => clearTimeout(timeoutId)
  }, [filters.searchQuery, filters.selectedCategory, filters.selectedTags, filters.sortBy])

  return {
    notes,
    tags,
    loading,
    error,
    newNote,
    editingNote,
    setNewNote,
    setEditingNote,
    fetchNotes,
    fetchTags,
    createNote,
    updateNote,
    deleteNote,
    createTag,
    addTagToNote,
    removeTagFromNote,
  }
}