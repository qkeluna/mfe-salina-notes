import React from 'react';
import { cn } from '@/lib/utils';
import { Close } from '@/assets/icons';

interface SkeletonLoaderProps {
  className?: string;
  onClose?: () => void;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  className,
  onClose,
}) => {
  return (
    <div
      className={cn('relative flex h-12 items-center space-x-2 p-3', className)}
    >
      <span className="mr-2 text-[16px] font-medium text-text-paragraph">
        Thinking
      </span>
      <div className="ml-2 flex space-x-1">
        <div
          className="h-1 w-1 animate-bounce rounded-full bg-blue-400"
          style={{ animationDelay: '0ms' }}
        />
        <div
          className="h-1 w-1 animate-bounce rounded-full bg-blue-400"
          style={{ animationDelay: '150ms' }}
        />
        <div
          className="h-1 w-1 animate-bounce rounded-full bg-blue-400"
          style={{ animationDelay: '300ms' }}
        />
        <div
          className="h-1 w-1 animate-bounce rounded-full bg-blue-400"
          style={{ animationDelay: '450ms' }}
        />
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-placeholder-dark/20 p-1 transition-colors duration-200"
          type="button"
          aria-label="Close"
        >
          <Close className="h-4 w-4 text-text-paragraph opacity-60" />
        </button>
      )}
    </div>
  );
};

export default SkeletonLoader;
