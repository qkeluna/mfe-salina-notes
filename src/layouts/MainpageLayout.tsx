/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/prop-types */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable react/no-unstable-nested-components */
import NotificationBanner from '@/components/customs/Banner/NotificationBanner';
import SalinaLogoWIthName from '@/assets/icons/SalinaLogoWIthName';
import SidebarToggle from '@/assets/icons/SidebarToggle';
import Sidebar from '@/components/customs/Sidebar/Sidebar';
import Timer from '@/components/customs/Timer/Timer';
import { Button } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
import { useTheme } from '@/components/ui/theme-provider';
import { Toaster } from '@/components/ui/toaster';
import useIdleTimeout from '@/hooks/useIdleTimeout';
import { mainLang } from '@/lib/lang/mainLang';
import { ILayout } from '@/lib/typings/ILayout';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import '@/styles/scrollbar.css';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useRef } from 'react';
import { AiFillInfoCircle } from 'react-icons/ai';

import { CONFIG } from '@/config/config';
import { useLocation } from 'react-router-dom';

const MainpageLayout = ({ className, children }: ILayout) => {
  const parentRef = useRef<HTMLDivElement | null>(null);
  const { pathname } = useLocation();
  const isInEmbedAgentRoute = pathname.includes('/agent/embed');

  const { removeUser, removeSalinaToken } = useAuthStore();
  const {
    isInactiveModalOpen,
    setIsInactiveModalOpen,
    isSidebarOpen,
    setIsSidebarOpen,
  } = useMainStore([
    'isInactiveModalOpen',
    'setIsInactiveModalOpen',
    'isSidebarOpen',
    'setIsSidebarOpen',
  ]);
  const { theme } = useTheme();

  const minutes = 30;
  const milliseconds = minutes * 60 * 1000;

  const handleOnLogout = () => {
    removeUser();
    removeSalinaToken();
    window.location.reload();
    window.location.href = AUTH_ROUTES.LOGIN;
    setIsInactiveModalOpen(false);
  };

  useIdleTimeout(milliseconds, () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    setIsInactiveModalOpen(true);
    window.postMessage({ event: 'logout', reason: 'idle_timeout' }, '*'); // trigger extension logout
  });

  return (
    <>
      {/* <ReactQueryDevtools initialIsOpen={false} /> */}
      {isInEmbedAgentRoute && (
        <div className="h-screen">
          {children}
          <Toaster />
          {/* 
          <div className="sticky bottom-6 w-[90%] mx-auto">
            {share.isShareMode ? <ShareButton /> : <ChatBar />}
          </div> */}
        </div>
      )}

      {!isInEmbedAgentRoute && (
        <div
          ref={parentRef}
          className={cn(
            'w-full !overflow-hidden flex flex-col bg-nav-main',
            className,
          )}
        >
          {/* Navigation section */}

          <div>
            <NotificationBanner />
          </div>

          {/* {isSidebarOpen && (
            <div
              className="w-screen h-full fixed inset-0 bg-gray-900 opacity-25 z-[55]"
              onClick={() => setSidebarOpen(!isSidebarOpen)}
            />
          )} */}

          <div className={cn('flex items-start justify-start h-screen')}>
            <div className="hidden cursor-pointer bg-nav-main h-full pb-6 min-[850px]:flex flex-col items-center select-none">
              {/* <a href={MAIN_ROUTES.HOME}>
                <img
                  id="unified-salina-logo"
                  src={Logo}
                  alt="unified-salina-logo"
                  className="mt-3 mb-1 size-8"
                />
              </a> */}

              <div
                className={cn(
                  'flex items-center gap-3 mt-3 mb-1',
                  isSidebarOpen && 'min-w-[200px] pl-[.9rem]',
                )}
              >
                <Button
                  variant="ghost"
                  className="hover:bg-transparent p-0 w-fit"
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  icon={
                    <SidebarToggle className="text-text-paragraph transition-all duration-200 ease-in-out size-[1.2rem]" />
                  }
                />

                {isSidebarOpen && (
                  <div className="flex-shrink-0 flex items-center gap-2">
                    {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
                    <a href={MAIN_ROUTES.HOME} className="flex-shrink-0">
                      <SalinaLogoWIthName className="h-[1.5rem] flex-shrink-0" />
                    </a>
                    <p className="text-text-paragraph text-xxs opacity-50">
                      {CONFIG.APP_VERSION.replace('-alpha', '')}
                    </p>
                  </div>
                )}
              </div>

              <Sidebar isSidebarOpen={isSidebarOpen} />
            </div>

            <div className="flex flex-col w-full">
              {/* Header */}
              {/* {!isTranscription && !isDocumentChatView && (
                <NavigationBar
                  isSidebarOpen={isSidebarOpen}
                  setSidebarOpen={setSidebarOpen}
                />
              )} */}

              {/* Contents */}

              <div
                // className={cn(
                //   `${handleClassName()}`,
                //   isTranscription &&
                //     'bg-transparent rounded-none overflow-hidden h-[calc(100svh)]',
                //   isLearn && 'bg-red-500/0 rounded-none h-[calc(100vh-78px)]',
                //   isFilesRoute && 'rounded-none h-[calc(100vh)] m-0 w-full',
                //   isInEmbedChatRoute && 'bg-transparent rounded-none',
                //   isNotes && ' rounded-noneh-screen m-0 w-full',
                //   isInVideoShare &&
                //     'bg-input-and-foreground-main mx-0 mt-0 w-[100%]',
                //   isInEmbedAgentCustomizePage &&
                //     'bg-background-100 mx-0 mt-0 w-[100%] h-[calc(100svh-3.5rem)]',
                //   isDocumentChatView &&
                //     'h-[calc(100svh)] overflow-hidden w-full',
                //   isSidebarOpen && 'w-[calc(100vw-200px)]',
                // )}
                className="main-container h-[calc(100vh-16px)] overflow-hidden"
              >
                {children}
                <Toaster />
              </div>
            </div>
          </div>
          <AlertDialog open={isInactiveModalOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogDescription
                  className={cn(
                    'flex items-start gap-4',
                    theme !== 'light' && 'text-text-paragraph',
                  )}
                >
                  <AiFillInfoCircle className=" text-[#faad14]" />
                  {mainLang.idleMessage}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <Button
                  id="logout-button-main"
                  className="text-text-paragraph"
                  variant="outline"
                  onClick={handleOnLogout}
                >
                  {mainLang.logoutButton}
                </Button>
                <Button
                  id="submit-button-main"
                  onClick={() => setIsInactiveModalOpen(false)}
                >
                  <Timer onSubmit={handleOnLogout} />
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </>
  );
};

export default MainpageLayout;
