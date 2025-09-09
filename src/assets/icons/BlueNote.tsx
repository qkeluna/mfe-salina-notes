/* eslint-disable no-bitwise */
import { cn } from '@/lib/utils';

const BlueNote = ({ className }: { className?: string }) => {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      className={cn('aspect-square w-[1rem]', className)}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M10.6667 16.6666L11.6523 15.0973C12.3388 14.0042 12.6821 13.4577 13.2263 13.3594C14.1123 13.1994 15.0281 13.8029 15.6667 14.3392"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M15.6667 8V12.6853C15.6667 13.4871 15.6667 13.8881 15.4676 14.2103C15.2684 14.5325 14.9098 14.7118 14.1926 15.0704L11.5631 16.3851C11.0026 16.6654 10.9972 16.6667 10.3705 16.6667H8.33335C6.44775 16.6667 5.50495 16.6667 4.91915 16.0809C4.33335 15.4951 4.33335 14.5523 4.33335 12.6667V8C4.33335 6.11438 4.33335 5.17157 4.91915 4.58579C5.50495 4 6.44775 4 8.33335 4H11.6667C13.5523 4 14.4951 4 15.0809 4.58579C15.6667 5.17157 15.6667 6.11438 15.6667 8Z"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <path
        d="M10 8H12.6667M7.33335 11.3333H12.6667"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.66665 3.33325V4.66659M9.99998 3.33325V4.66659M13.3333 3.33325V4.66659"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default BlueNote;
