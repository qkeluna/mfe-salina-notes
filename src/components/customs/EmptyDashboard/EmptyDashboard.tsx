/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Folder } from '@/assets/icons';
import { emptyDashboardLang } from '@/lib/lang/emptyDashboardLang';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useLocation, useNavigate } from 'react-router-dom';

interface Props {
  create?: () => void;
  isLoading?: boolean;
}

const EmptyDashboard = ({ create, isLoading }: Props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  const getEmptyMessage = () => {
    switch (currentPath) {
      case '/chats/home':
        return emptyDashboardLang.Page.Chats;
      case '/notes':
        return emptyDashboardLang.Page.Notes;
      case '/files':
        return emptyDashboardLang.Page.Files;
      default:
        return {
          heading: 'No items found',
          label: 'You don’t have any items yet, start creating some.',
          cta: '',
          icon: <Folder className="stroke-[#050505] text-[#050505]" />,
        };
    }
  };

  const emptyMessage = getEmptyMessage();
  return (
    <div className="mt-16 flex h-full w-full flex-col items-center justify-center gap-4 text-text-paragraph">
      <div className="rounded-full bg-[#ECECEC] p-7">{emptyMessage.icon}</div>
      <div className="flex flex-col items-center gap-2">
        <p className="font-semibold">{emptyMessage.heading}</p>
        <p className="text-center">
          {emptyMessage.label}{' '}
          <span
            onClick={() => {
              if (currentPath === '/notes' && typeof create === 'function') {
                create();
              } else {
                navigate(MAIN_ROUTES.HOME);
              }
            }}
            className={cn(
              'cursor-pointer text-center font-semibold text-primary-500 underline',
              isLoading && 'pointer-events-none opacity-50',
            )}
          >
            {emptyMessage.cta}
          </span>
        </p>
      </div>
    </div>
  );
};

export default EmptyDashboard;
