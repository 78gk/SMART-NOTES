'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, Plus, Tag, Calendar, Filter, Edit, Trash2, Save, X, Loader2 } from 'lucide-react'
import { toast } from '@/hooks/use-toast'
import { TagInput } from '@/components/tag-input'
import { useNotes } from '@/hooks/use-notes'

export default function NotesApp() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'updatedAt' | 'createdAt' | 'title'>('updatedAt')
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { 
    notes, 
    tags, 
    loading, 
    error, 
    newNote, 
    editingNote, 
    setNewNote, 
    setEditingNote,
    createNote, 
    updateNote, 
    deleteNote, 
    createTag 
  } = useNotes({
    searchQuery,
    selectedTags,
    selectedCategory,
    sortBy
  })

  const categories = ['all', 'Work', 'Personal', 'Ideas', 'Projects']

  const handleCreateNote = async () => {
    if (!newNote.title.trim()) {
      toast({ title: 'Error', description: 'Title is required', variant: 'destructive' })
      return
    }

    setIsSubmitting(true)
    const result = await createNote(newNote)
    
    if (result.success) {
      setNewNote({ title: '', content: '', tags: [], category: '' })
      setIsCreateDialogOpen(false)
      toast({ title: 'Success', description: 'Note created successfully' })
    } else {
      toast({ title: 'Error', description: result.error || 'Failed to create note', variant: 'destructive' })
    }
    
    setIsSubmitting(false)
  }

  const handleUpdateNote = async () => {
    if (!editingNote || !editingNote.title.trim()) {
      toast({ title: 'Error', description: 'Title is required', variant: 'destructive' })
      return
    }

    setIsSubmitting(true)
    const result = await updateNote(editingNote.id, {
      title: editingNote.title,
      content: editingNote.content,
      tags: editingNote.tags,
      category: editingNote.category
    })
    
    if (result.success) {
      setEditingNote(null)
      toast({ title: 'Success', description: 'Note updated successfully' })
    } else {
      toast({ title: 'Error', description: result.error || 'Failed to update note', variant: 'destructive' })
    }
    
    setIsSubmitting(false)
  }

  const handleDeleteNote = async (id: string) => {
    const result = await deleteNote(id)
    
    if (result.success) {
      toast({ title: 'Success', description: 'Note deleted successfully' })
    } else {
      toast({ title: 'Error', description: result.error || 'Failed to delete note', variant: 'destructive' })
    }
  }

  const handleAddTag = (tag: string, isNewNote = false) => {
    if (isNewNote) {
      if (!newNote.tags.includes(tag)) {
        setNewNote({ ...newNote, tags: [...newNote.tags, tag] })
      }
    } else if (editingNote) {
      if (!editingNote.tags.includes(tag)) {
        setEditingNote({ ...editingNote, tags: [...editingNote.tags, tag] })
      }
    }
  }

  const handleRemoveTag = (tag: string, isNewNote = false) => {
    if (isNewNote) {
      setNewNote({ ...newNote, tags: newNote.tags.filter(t => t !== tag) })
    } else if (editingNote) {
      setEditingNote({ ...editingNote, tags: editingNote.tags.filter(t => t !== tag) })
    }
  }

  const handleCreateTag = async (tagName: string) => {
    const result = await createTag(tagName)
    if (result.success) {
      handleAddTag(result.data!.name, true)
      toast({ title: 'Success', description: 'Tag created successfully' })
    } else {
      toast({ title: 'Error', description: result.error || 'Failed to create tag', variant: 'destructive' })
    }
  }

  const toggleTagFilter = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">Error: {error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold">Notes</h1>
            <p className="text-muted-foreground">Organize your thoughts with smart tagging</p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                New Note
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>Create New Note</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Input
                  placeholder="Note title..."
                  value={newNote.title}
                  onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                />
                <Textarea
                  placeholder="Write your note content..."
                  value={newNote.content}
                  onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                  rows={6}
                />
                <div className="space-y-2">
                  <label className="text-sm font-medium">Category</label>
                  <Select value={newNote.category} onValueChange={(value) => setNewNote({ ...newNote, category: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.filter(cat => cat !== 'all').map(category => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Tags</label>
                  <TagInput
                    selectedTags={newNote.tags}
                    availableTags={tags}
                    onTagAdd={(tag) => handleAddTag(tag, true)}
                    onTagRemove={(tag) => handleRemoveTag(tag, true)}
                    onTagCreate={handleCreateTag}
                    placeholder="Add tags..."
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateNote} disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    Create Note
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search and Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
          <div className="lg:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(category => (
                <SelectItem key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={(value: 'updatedAt' | 'createdAt' | 'title') => setSortBy(value)}>
            <SelectTrigger>
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="updatedAt">Last Modified</SelectItem>
              <SelectItem value="createdAt">Created</SelectItem>
              <SelectItem value="title">Title</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Tag Filters */}
        {tags.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="h-4 w-4" />
              <span className="text-sm font-medium">Filter by tags:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <Badge
                  key={tag.id}
                  variant={selectedTags.includes(tag.name) ? "default" : "outline"}
                  className={`cursor-pointer ${
                    selectedTags.includes(tag.name) ? tag.color + " text-white" : ""
                  }`}
                  onClick={() => toggleTagFilter(tag.name)}
                >
                  <Tag className="h-3 w-3 mr-1" />
                  {tag.name} ({tag.count})
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        )}

        {/* Notes Grid */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {notes.map(note => (
              <Card key={note.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg line-clamp-2">{note.title}</CardTitle>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingNote(note)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteNote(note.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {note.category && (
                    <Badge variant="outline" className="w-fit">
                      {note.category}
                    </Badge>
                  )}
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-3">
                    {note.content}
                  </p>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {note.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="h-3 w-3" />
                    <span>Updated {formatDate(note.updatedAt)}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Edit Note Dialog */}
        <Dialog open={!!editingNote} onOpenChange={() => setEditingNote(null)}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Edit Note</DialogTitle>
            </DialogHeader>
            {editingNote && (
              <div className="space-y-4">
                <Input
                  placeholder="Note title..."
                  value={editingNote.title}
                  onChange={(e) => setEditingNote({ ...editingNote, title: e.target.value })}
                />
                <Textarea
                  placeholder="Write your note content..."
                  value={editingNote.content}
                  onChange={(e) => setEditingNote({ ...editingNote, content: e.target.value })}
                  rows={6}
                />
                <div className="space-y-2">
                  <label className="text-sm font-medium">Category</label>
                  <Select value={editingNote.category || ''} onValueChange={(value) => setEditingNote({ ...editingNote, category: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.filter(cat => cat !== 'all').map(category => (
                        <SelectItem key={category} value={category}>{category}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Tags</label>
                  <TagInput
                    selectedTags={editingNote.tags}
                    availableTags={tags}
                    onTagAdd={(tag) => handleAddTag(tag, false)}
                    onTagRemove={(tag) => handleRemoveTag(tag, false)}
                    onTagCreate={async (tagName) => {
                      const result = await createTag(tagName)
                      if (result.success) {
                        handleAddTag(result.data!.name, false)
                        toast({ title: 'Success', description: 'Tag created successfully' })
                      } else {
                        toast({ title: 'Error', description: result.error || 'Failed to create tag', variant: 'destructive' })
                      }
                    }}
                    placeholder="Add tags..."
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setEditingNote(null)}>
                    Cancel
                  </Button>
                  <Button onClick={handleUpdateNote} disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Empty State */}
        {!loading && notes.length === 0 && (
          <div className="text-center py-12">
            <div className="text-muted-foreground mb-4">
              <Search className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No notes found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create your first note
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}