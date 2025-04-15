import React from 'react';
import Image from 'next/image';

// Define interface for a content block in a post
interface ContentBlock {
  id?: string;
  type: 'text' | 'image';
  content: string;
  position: number;
}

// Define props for the PostRenderer component
interface PostRendererProps {
  contentBlocks: ContentBlock[];
  className?: string;
}

/**
 * PostRenderer component displays post content blocks in the correct order,
 * preserving the formatting as created in the PostInput editor.
 */
export default function PostRenderer({ contentBlocks, className = '' }: PostRendererProps) {
  // Sort blocks by position to ensure correct display
  const sortedBlocks = [...contentBlocks].sort((a, b) => a.position - b.position);

  return (
    <div className={`post-content ${className}`}>
      {sortedBlocks.map((block, index) => {
        // Render text block
        if (block.type === 'text') {
          // Split text by new lines and create paragraph elements
          const paragraphs = block.content.split('\n').filter(p => p.trim().length > 0);
          
          return (
            <div key={block.id || `text-${index}`} className="text-block">
              {paragraphs.map((paragraph, pIndex) => (
                <p key={`p-${index}-${pIndex}`} className="text-white mb-3">
                  {paragraph}
                </p>
              ))}
            </div>
          );
        }
        
        // Render image block
        if (block.type === 'image') {
          return (
            <div key={block.id || `img-${index}`} className="image-block relative w-full max-w-3xl">
              <img 
                src={block.content} 
                alt="Post media" 
                className="rounded-md max-w-full max-h-96 object-contain border border-blackLighter"
              />
            </div>
          );
        }
        
        // Default return for any unhandled block types
        return null;
      })}
    </div>
  );
}
