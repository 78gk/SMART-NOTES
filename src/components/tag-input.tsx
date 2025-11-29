'use client'

import { useState, useEffect, useRef } from 'react'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { X, Plus } from 'lucide-react'
import { Tag } from '@/hooks/use-notes'

interface TagInputProps {
  selectedTags: string[]
  availableTags: Tag[]
  onTagAdd: (tag: string) => void
  onTagRemove: (tag: string) => void
  onTagCreate?: (tag: string) => void
  placeholder?: string
  className?: string
}

export function TagInput({
  selectedTags,
  availableTags,
  onTagAdd,
  onTagRemove,
  onTagCreate,
  placeholder = "Add tags...",
  className = ""
}: TagInputProps) {
  const [inputValue, setInputValue] = useState('')
  const [suggestions, setSuggestions] = useState<Tag[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const suggestionsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (inputValue.trim()) {
      const filtered = availableTags.filter(tag => 
        tag.name.toLowerCase().includes(inputValue.toLowerCase()) &&
        !selectedTags.includes(tag.name)
      )
      setSuggestions(filtered)
      setShowSuggestions(filtered.length > 0)
    } else {
      setSuggestions([])
      setShowSuggestions(false)
    }
  }, [inputValue, availableTags, selectedTags])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        suggestionsRef.current && 
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current && 
        !inputRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
  }

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault()
      const tagToAdd = inputValue.trim()
      
      if (!selectedTags.includes(tagToAdd)) {
        const existingTag = availableTags.find(tag => 
          tag.name.toLowerCase() === tagToAdd.toLowerCase()
        )
        
        if (existingTag) {
          onTagAdd(existingTag.name)
        } else if (onTagCreate) {
          onTagCreate(tagToAdd)
        } else {
          onTagAdd(tagToAdd)
        }
      }
      
      setInputValue('')
      setShowSuggestions(false)
    } else if (e.key === 'Escape') {
      setShowSuggestions(false)
      inputRef.current?.blur()
    }
  }

  const handleSuggestionClick = (tag: Tag) => {
    onTagAdd(tag.name)
    setInputValue('')
    setShowSuggestions(false)
    inputRef.current?.focus()
  }

  const handleRemoveTag = (tag: string) => {
    onTagRemove(tag)
  }

  const handleInputFocus = () => {
    if (inputValue.trim()) {
      setShowSuggestions(true)
    }
  }

  return (
    <div className={`relative ${className}`}>
      {/* Selected Tags */}
      <div className="flex flex-wrap gap-2 mb-2">
        {selectedTags.map(tag => {
          const tagData = availableTags.find(t => t.name === tag)
          return (
            <Badge 
              key={tag} 
              variant="secondary" 
              className={`flex items-center gap-1 ${
                tagData ? tagData.color + ' text-white' : ''
              }`}
            >
              {tag}
              <X 
                className="h-3 w-3 cursor-pointer hover:text-red-500" 
                onClick={() => handleRemoveTag(tag)}
              />
            </Badge>
          )
        })}
      </div>

      {/* Input Field */}
      <div className="relative">
        <Input
          ref={inputRef}
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleInputKeyDown}
          onFocus={handleInputFocus}
          placeholder={placeholder}
          className="w-full"
        />
        
        {/* Suggestions Dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div 
            ref={suggestionsRef}
            className="absolute top-full left-0 right-0 z-10 mt-1 bg-background border border-border rounded-md shadow-lg max-h-48 overflow-y-auto"
          >
            {suggestions.map(tag => (
              <div
                key={tag.id}
                className="flex items-center justify-between p-2 hover:bg-accent cursor-pointer border-b border-border last:border-b-0"
                onClick={() => handleSuggestionClick(tag)}
              >
                <div className="flex items-center gap-2">
                  <Badge className={`text-xs ${tag.color} text-white`}>
                    {tag.name}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {tag.count} note{tag.count !== 1 ? 's' : ''}
                  </span>
                </div>
                <Plus className="h-4 w-4 text-muted-foreground" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create New Tag Hint */}
      {inputValue.trim() && !availableTags.some(tag => 
        tag.name.toLowerCase() === inputValue.trim().toLowerCase()
      ) && (
        <div className="mt-1 text-xs text-muted-foreground">
          Press Enter to create new tag "{inputValue.trim()}"
        </div>
      )}
    </div>
  )
}