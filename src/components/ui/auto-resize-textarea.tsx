import { cn } from '@/lib/utils';
import * as React from 'react';

export interface AutoResizeTextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  minRows?: number;
  maxRows?: number;
}

export const AutoResizeTextarea = React.forwardRef<
  HTMLTextAreaElement,
  AutoResizeTextareaProps
>(({ className, minRows = 1, maxRows, style, onInput, ...props }, ref) => {
  const innerRef = React.useRef<HTMLTextAreaElement>(null);
  React.useImperativeHandle(ref, () => innerRef.current as HTMLTextAreaElement);

  const resize = () => {
    const el = innerRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight || '0');
    const border = el.offsetHeight - el.clientHeight; // border+padding adjustment
    let height = el.scrollHeight;

    if (maxRows && lineHeight) {
      const max = maxRows * lineHeight + border;
      el.style.overflowY = height > max ? 'auto' : 'hidden';
      height = Math.min(height, max);
    } else {
      el.style.overflowY = 'hidden';
    }

    el.style.height = `${height}px`;
  };

  React.useLayoutEffect(() => {
    resize();
  }, [props.value]);
  React.useEffect(() => {
    resize();
  }, []);

  return (
    <textarea
      ref={innerRef}
      rows={minRows}
      className={cn(
        'flex w-full rounded-md bg-transparent text-sm',
        'placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50',
        'resize-none whitespace-normal break-words focus-visible:outline-none',
        className,
      )}
      style={style}
      onInput={(e) => {
        resize();
        onInput?.(e);
      }}
      {...props}
    />
  );
});
AutoResizeTextarea.displayName = 'AutoResizeTextarea';
