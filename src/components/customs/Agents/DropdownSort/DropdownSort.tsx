/* eslint-disable @typescript-eslint/no-unused-vars */
import SortIcon from '@/assets/icons/SortIcon';
import { Button } from '@/components/ui';
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import TooltipWrapper from '../../Wrappers/TooltipWrapper';

interface Props {
  icon?: JSX.Element;
  sortChildren?: JSX.Element;
  innerChildClass?: string;
  name?: string;
  buttonClassName?: string;
  buttonChildClass?: string;
  iconClassName?: string;
  disabled?: boolean;
  variant?:
    | 'outline'
    | 'ghost'
    | 'link'
    | 'default'
    | 'destructive'
    | 'secondary';
  disabledTooltip?: boolean;
}

const DropdownSort = ({
  icon,
  sortChildren,
  name,
  buttonClassName,
  disabled,
  buttonChildClass,
  innerChildClass,
  iconClassName,
  variant,
  disabledTooltip = true,
}: Props) => {
  return (
    <DropdownMenu>
      <TooltipWrapper
        side="top"
        content="More Options"
        disableTooltip={disabledTooltip}
      >
        <DropdownMenuTrigger className="isolate" asChild>
          <Button
            id="dropdown-sort"
            innerChildClass={innerChildClass}
            childClass={buttonChildClass}
            disabled={disabled}
            className={cn('bg-white font-normal text-black', buttonClassName)}
            variant={variant || 'outline'}
            icon={
              icon || (
                <SortIcon
                  className={cn(
                    'h-[16px] w-[16px] flex-shrink-0 text-inherit',
                    iconClassName,
                  )}
                />
              )
            }
          >
            {name}
          </Button>
        </DropdownMenuTrigger>
      </TooltipWrapper>
      {sortChildren}
    </DropdownMenu>
  );
};

export default DropdownSort;
