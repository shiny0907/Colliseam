"use client";
import { useState, useCallback, useEffect, useRef } from "react";
import { availableTags } from "@/utils/data/tags";

interface TagInputProps {
  tags: string[];
  setTags: (tags: string[]) => void;
  maxTags?: number;
  placeholder?: string;
  className?: string;
  suggestionsLimit?: number;
  customTags?: string[];
}

export default function TagInput({
  tags,
  setTags,
  maxTags = 5,
  placeholder = "Add tags...",
  className = "",
  suggestionsLimit = 5,
  customTags
}: TagInputProps) {
  const [tagInput, setTagInput] = useState("");
  const [filteredTags, setFilteredTags] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  
  // Use customTags if provided, otherwise use availableTags
  const tagsSource = customTags || availableTags;

  const handleTagInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setTagInput(value);
    setValidationError(null);
    
    if (value.trim()) {
      const filtered = tagsSource
        .filter(tag => tag.toLowerCase().includes(value.toLowerCase()))
        .slice(0, suggestionsLimit);
      setFilteredTags(filtered);
      setShowSuggestions(true);
    } else {
      setFilteredTags([]);
      setShowSuggestions(false);
    }
  }, [tagsSource, suggestionsLimit]);

  const validateTag = useCallback((tag: string): { isValid: boolean; error: string | null } => {
    const trimmedTag = tag.trim();
    
    // Check if empty
    if (!trimmedTag) {
      return { isValid: false, error: "Tag cannot be empty" };
    }
    
    // Validate tag length
    if (trimmedTag.length > 30) {
      return { isValid: false, error: "Tag must be 30 characters or less" };
    }
    
    // Validate tag characters (only letters, numbers, underscores, periods, and dashes)
    const validTagRegex = /^[a-zA-Z0-9_.-]+$/;
    if (!validTagRegex.test(trimmedTag)) {
      return { isValid: false, error: "Tag can only contain letters, numbers, underscores, periods, and dashes" };
    }
    
    // Check if tag already exists
    if (tags.includes(trimmedTag)) {
      return { isValid: false, error: "Tag already exists" };
    }
    
    // Check if max tags reached
    if (tags.length >= maxTags) {
      return { isValid: false, error: `Maximum of ${maxTags} tags allowed` };
    }
    
    return { isValid: true, error: null };
  }, [tags, maxTags]);

  const addTag = useCallback((tag: string) => {
    const { isValid, error } = validateTag(tag);
    
    if (!isValid) {
      setValidationError(error);
      return;
    }
    
    setTags([...tags, tag.trim()]);
    setTagInput("");
    setFilteredTags([]);
    setShowSuggestions(false);
    setValidationError(null);
    
    // Focus the input after adding a tag
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [tags, setTags, validateTag]);

  const handleSuggestionClick = useCallback((tag: string) => {
    console.log("Suggestion clicked:", tag);
    addTag(tag);
  }, [addTag]);

  const removeTag = useCallback((tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
    
    // Focus the input after removing a tag
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, [tags, setTags]);

  const handleTagKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (tagInput.trim()) {
        addTag(tagInput);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setValidationError(null);
    } else if (e.key === 'Backspace' && tagInput === '' && tags.length > 0) {
      // Remove the last tag when backspace is pressed and input is empty
      const newTags = [...tags];
      newTags.pop();
      setTags(newTags);
    }
  }, [tagInput, addTag, tags, setTags]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      // Only close if clicking outside both the input and suggestions
      if (
        inputRef.current && 
        !inputRef.current.contains(e.target as Node) &&
        suggestionsRef.current && 
        !suggestionsRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className={`flex flex-col ${className}`}>
      <div 
        className="flex flex-wrap items-center gap-2 rounded-xl bg-blackLight p-2 focus-within:ring-1 focus-within:ring-primary"
        onClick={() => inputRef.current?.focus()}
      >
        {tags.map((tag) => (
          <div key={tag} className="flex items-center gap-1 rounded-full bg-primary px-2 py-1 text-xs text-white">
            {tag}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeTag(tag);
              }}
              className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-white/20 text-xs hover:bg-white/30"
            >
              ×
            </button>
          </div>
        ))}
        <div className="relative flex-1 min-w-[120px]">
          <input
            ref={inputRef}
            type="text"
            placeholder={tags.length === 0 ? placeholder : ""}
            value={tagInput}
            onChange={handleTagInputChange}
            onKeyDown={handleTagKeyDown}
            onFocus={() => tagInput.trim() && setShowSuggestions(true)}
            className="w-full bg-transparent px-2 py-1 text-white placeholder:text-white/50 focus:outline-none"
          />
          {validationError && (
            <div className="absolute left-0 right-0 mt-1 text-xs text-red-500">{validationError}</div>
          )}
          {showSuggestions && filteredTags.length > 0 && (
            <div 
              ref={suggestionsRef}
              className="absolute left-0 right-0 z-10 mt-1 max-h-40 overflow-y-auto rounded-xl bg-blackLighter py-1 shadow-lg"
            >
              {filteredTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className="w-full cursor-pointer px-4 py-2 text-left hover:bg-blackLight"
                  onClick={() => handleSuggestionClick(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {maxTags && (
        <div className="mt-1 text-xs text-white/50">
          {tags.length}/{maxTags} tags
        </div>
      )}
    </div>
  );
}
