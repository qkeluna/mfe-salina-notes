import React, { useRef, useEffect, useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { cn } from '@/lib/utils';
import { useNotesStore } from '@/zustand/stores/notesStore';
import SkeletonLoader from './SkeletonLoader';
import '@/styles/scrollbar.css';

// Custom markdown components - only paragraph rendering
const createMarkdownComponents = () => ({
  p: ({ children, ...props }: any) => (
    <p
      className="mb-2 text-text-paragraph last:mb-0"
      style={{
        fontFamily: 'Inter',
        fontWeight: 400,
        fontSize: '14px',
        lineHeight: '22px',
        letterSpacing: '0%',
        verticalAlign: 'middle',
      }}
      {...props}
    >
      {children}
    </p>
  ),
  // Map all other elements to paragraphs
  h1: ({ children, ...props }: any) => (
    <p
      className="mb-2 font-bold text-text-paragraph last:mb-0"
      style={{
        fontFamily: 'Inter',
        fontWeight: 600,
        fontSize: '14px',
        lineHeight: '22px',
        letterSpacing: '0%',
        verticalAlign: 'middle',
      }}
      {...props}
    >
      {children}
    </p>
  ),
  h2: ({ children, ...props }: any) => (
    <p
      className="mb-2 font-bold text-text-paragraph last:mb-0"
      style={{
        fontFamily: 'Inter',
        fontWeight: 600,
        fontSize: '14px',
        lineHeight: '22px',
        letterSpacing: '0%',
        verticalAlign: 'middle',
      }}
      {...props}
    >
      {children}
    </p>
  ),
  h3: ({ children, ...props }: any) => (
    <p
      className="mb-2 font-bold text-text-paragraph last:mb-0"
      style={{
        fontFamily: 'Inter',
        fontWeight: 600,
        fontSize: '14px',
        lineHeight: '22px',
        letterSpacing: '0%',
        verticalAlign: 'middle',
      }}
      {...props}
    >
      {children}
    </p>
  ),
  ul: ({ children, ...props }: any) => (
    <p
      className="mb-2 text-text-paragraph last:mb-0"
      style={{
        fontFamily: 'Inter',
        fontWeight: 400,
        fontSize: '14px',
        lineHeight: '22px',
        letterSpacing: '0%',
        verticalAlign: 'middle',
      }}
      {...props}
    >
      {children}
    </p>
  ),
  ol: ({ children, ...props }: any) => (
    <p
      className="mb-2 text-text-paragraph last:mb-0"
      style={{
        fontFamily: 'Inter',
        fontWeight: 400,
        fontSize: '14px',
        lineHeight: '22px',
        letterSpacing: '0%',
        verticalAlign: 'middle',
      }}
      {...props}
    >
      {children}
    </p>
  ),
  li: ({ children, ...props }: any) => (
    <p
      className="mb-2 text-text-paragraph last:mb-0"
      style={{
        fontFamily: 'Inter',
        fontWeight: 400,
        fontSize: '14px',
        lineHeight: '22px',
        letterSpacing: '0%',
        verticalAlign: 'middle',
      }}
      {...props}
    >
      {children}
    </p>
  ),
  strong: ({ children, ...props }: any) => (
    <strong
      className="font-bold text-text-paragraph"
      style={{
        fontFamily: 'Inter',
        fontWeight: 600,
        fontSize: '14px',
        lineHeight: '22px',
        letterSpacing: '0%',
        verticalAlign: 'middle',
      }}
      {...props}
    >
      {children}
    </strong>
  ),
  em: ({ children, ...props }: any) => (
    <em
      className="italic text-text-paragraph"
      style={{
        fontFamily: 'Inter',
        fontWeight: 400,
        fontSize: '14px',
        lineHeight: '22px',
        letterSpacing: '0%',
        verticalAlign: 'middle',
      }}
      {...props}
    >
      {children}
    </em>
  ),
});

interface NoteExplainProps {
  selectedText: string; // Keep for compatibility with parent component
  onClose: () => void;
  onTryAgain: () => void;
}

const NoteExplain: React.FC<NoteExplainProps> = ({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  selectedText,
  onClose,
  onTryAgain,
}) => {
  const { explainResponse, isExplainLoading, explainError } = useNotesStore();
  const [isClosing, setIsClosing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle animated close
  const handleClose = useCallback(() => {
    setIsClosing(true);
    // Wait for animation to complete before calling onClose
    setTimeout(() => {
      onClose();
    }, 300); // Match the animation duration
  }, [onClose]);

  // Handle click outside to close the component
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        handleClose();
      }
    };

    // Add event listener on mount
    document.addEventListener('mousedown', handleClickOutside);

    // Cleanup event listener on unmount
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [handleClose]);

  // Calculate dynamic height based on content
  const calculateContentHeight = () => {
    if (isExplainLoading) {
      return 'h-12'; // Fixed height for loading state to match SkeletonLoader
    }

    if (explainError) {
      return 'h-20'; // Fixed height for error state
    }

    if (explainResponse) {
      // More accurate line estimation based on content
      const textLines = explainResponse.split('\n');
      const avgCharsPerLine = 70; // Reduced to account for padding and scrollbar

      let totalLines = 0;
      textLines.forEach((line) => {
        if (line.trim() === '') {
          totalLines += 1; // Empty lines
        } else {
          totalLines += Math.ceil(line.length / avgCharsPerLine) || 1;
        }
      });

      // Set a more reasonable max height to ensure scrollbar appears for longer content
      const estimatedLines = Math.min(Math.max(totalLines, 3), 10); // Min 3 lines, max 10 lines
      const lineHeight = 22; // 22px line height from style
      const padding = 24; // 12px top + 12px bottom (p-3)
      const maxHeight = 240; // Maximum height before scrolling (approximately 10 lines)
      const calculatedHeight = estimatedLines * lineHeight + padding;

      // Ensure we don't exceed max height to enable scrolling
      const finalHeight = Math.min(calculatedHeight, maxHeight);
      return `h-[${finalHeight}px] max-h-[240px]`;
    }

    return 'h-20'; // Default height for empty state
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        'w-[400px] max-w-[90vw] duration-300 ease-out',
        isClosing
          ? 'animate-out fade-out-0'
          : 'animate-in fade-in-0 slide-in-from-bottom-4',
      )}
    >
      {/* Explanation content */}
      <div className="mb-4">
        <div
          className={cn(
            'rounded-lg text-sm leading-relaxed shadow-xl',
            'bg-note-explain-card text-text-paragraph',
            'transform pb-4 transition-all duration-300 ease-out',
            'animate-in fade-in-0 slide-in-from-top-2',
            isExplainLoading
              ? 'overflow-hidden'
              : 'scrollbar-always-visible px-7 py-6',
            calculateContentHeight(),
          )}
        >
          {(() => {
            if (isExplainLoading) {
              return (
                <div className="duration-200 animate-in fade-in-0">
                  <SkeletonLoader onClose={handleClose} />
                </div>
              );
            }

            if (explainError) {
              return (
                <div className="flex h-20 flex-col items-center justify-center space-y-2 duration-300 animate-in fade-in-0 slide-in-from-top-2">
                  <div className="h-4 w-4 text-red-400 delay-100 duration-200 animate-in zoom-in-0">
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <span className="text-center text-xs text-red-400 delay-200 duration-200 animate-in fade-in-0 slide-in-from-bottom-1">
                    {explainError}
                  </span>
                </div>
              );
            }

            if (explainResponse) {
              return (
                <div className="duration-400 animate-in fade-in-0 slide-in-from-bottom-2">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    className="text-text-paragraph"
                    components={createMarkdownComponents()}
                    skipHtml={false}
                  >
                    {explainResponse}
                  </ReactMarkdown>
                  {isExplainLoading && explainResponse && (
                    <span className="ml-1 animate-pulse text-text-paragraph opacity-75">
                      |
                    </span>
                  )}
                </div>
              );
            }

            return (
              <div className="flex h-20 items-center justify-center duration-300 animate-in fade-in-0">
                <span className="text-center text-xs text-text-paragraph opacity-75">
                  No explanation available
                </span>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Action buttons card - only show when not loading */}
      {!isExplainLoading && (
        <div
          className={cn(
            'w-[220px] rounded-lg bg-note-explain-card shadow-xl',
            'transform transition-all delay-150 duration-300 ease-out',
            'animate-in fade-in-0 slide-in-from-bottom-2',
          )}
        >
          <div className="flex w-full flex-col items-start justify-start">
            {/* Show Try Again button only if there's an error or if we have a response */}
            {(explainError || explainResponse) && (
              <button
                type="button"
                onClick={onTryAgain}
                disabled={isExplainLoading}
                className={cn(
                  'flex w-full flex-1 items-center px-3 py-3 text-sm font-medium',
                  'text-text-paragraph disabled:cursor-not-allowed disabled:opacity-50',
                  'transition-all duration-200 ease-out',
                  'rounded-t-lg hover:bg-hover-action-button',
                  'delay-200 animate-in fade-in-0 slide-in-from-left-2',
                )}
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                <span className="ml-2">Try Again</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className={cn(
                'flex w-full flex-1 items-center px-3 py-3 text-sm font-medium',
                'bg-transparent text-text-paragraph',
                'transition-all duration-200 ease-out',
                'hover:bg-hover-action-button',
                'delay-250 animate-in fade-in-0 slide-in-from-right-2',
                // Apply appropriate border radius based on whether Try Again button is shown
                explainError || explainResponse ? 'rounded-b-lg' : 'rounded-lg',
              )}
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
              <span className="ml-2">Close</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoteExplain;
