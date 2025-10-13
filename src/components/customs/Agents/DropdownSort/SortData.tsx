import SortIcon from '@/assets/icons/SortIcon';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useLocation, useSearchParams } from 'react-router-dom';

type SortItems = {
  value: string;
  label: string;
};

interface Props {
  setSort: React.Dispatch<React.SetStateAction<string>>;
  sortItems: SortItems[];
  selectTriggerClassName?: string;
  isNotAvailable?: boolean;
  // refetch?: () => void;
}

const SortData = ({
  setSort,
  sortItems,
  selectTriggerClassName,
  isNotAvailable,
  // refetch,
}: Props) => {
  // const queryClient = useQueryClient();
  const [, setSearchParams] = useSearchParams();
  const { pathname } = useLocation();
  return (
    <Select
      onValueChange={(value) => {
        // queryClient.invalidateQueries({
        //   queryKey: ['myFiles_infiniteFolders_fromModal'],
        // });
        // if (refetch) {
        //   refetch();
        // }
        if (pathname.includes('agents')) {
          setSearchParams(
            (prev) => {
              prev.set('sort', value);
              return prev;
            },
            { replace: true },
          );
        }
        setSort(value);
      }}
      disabled={isNotAvailable}
    >
      <SelectTrigger
        id="sort-dropdown-component"
        icon={<SortIcon className="mr-1 h-4 w-4" />}
        className={cn(
          // w-[min(90px,100%)]
          'm-0 w-min justify-start gap-1 px-3 py-2 text-sm font-normal duration-300 hover:bg-hover-main focus:outline-0 focus:ring-0',
          selectTriggerClassName,
        )}
        hasChevron={false}
      >
        <SelectValue className="font-normal" placeholder="Sort" />
      </SelectTrigger>
      <SelectContent
        align="end"
        className="border-none bg-popup-menu p-2 shadow-inputFieldFocused"
      >
        {sortItems.map((sort) => {
          return (
            <SelectItem
              key={`${sort.value}`}
              value={sort.value}
              id={`${sort.value}-button`}
              className="cursor-pointer hover:bg-card-hover hover:text-text-paragraph focus:bg-card-hover"
            >
              {sort.label}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
};

export default SortData;
