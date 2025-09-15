import { Skeleton } from '@/components/ui/skeleton';

const AgentCardSkeleton = () => {
  return (
    <div className="flex w-full cursor-pointer items-start justify-start gap-3 rounded-md border bg-input-and-foreground-main px-5 py-4">
      <Skeleton progressAnimate className="h-12 w-12 rounded-full" />
      <div className="flex w-full flex-col items-start justify-evenly gap-1">
        <div className="mb-1 flex w-full flex-col items-start gap-2">
          <Skeleton progressAnimate className="h-4 w-[25%]" />
          <Skeleton progressAnimate className="h-4 w-full" />
        </div>
        <div className="flex w-full items-center justify-start gap-3">
          <Skeleton progressAnimate className="h-4 w-[10%]" />
          <Skeleton progressAnimate className="h-4 w-[10%]" />
        </div>
      </div>
    </div>
  );
};

export default AgentCardSkeleton;
