/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-param-reassign */
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
} from '@/components/ui/alert-dialog';
// import { ReactPlugin } from '@stagewise-plugins/react';
// import { StagewiseToolbar } from '@stagewise/toolbar-react';
import axios from 'axios';
import { useCallback, useEffect } from 'react';
import { AiFillInfoCircle } from 'react-icons/ai';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';
import { Modal } from './components/customs/Wrappers';
import { Button } from './components/ui';
import { useTheme } from './components/ui/theme-provider';
import { chatLang } from './lib/lang/chatLang';
import { IIPInfoResponse } from './lib/typings/IGeolocation';
import { cn } from './lib/utils';
import Provider from './Provider';
import { PrivateRoutes } from './routes';
import { AUTH_ROUTES } from './routings/publicRoutes';
import { useAuthStore } from './zustand/stores/authStore';
import { useLogStore } from './zustand/stores/logStore';
import { useMainStore } from './zustand/stores/mainStore';
// import { shareStore } from './zustand/stores/shareStore';

const App = () => {
  const { modalConfig, closeModal, share, setShare } = useMainStore([
    'modalConfig',
    'closeModal',
    'share',
    'setShare',
    'openSourceModal',
  ]);
  //  const { setPreviousButton } = shareStore();
  const { user, salinaToken } = useAuthStore();
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);
  const fileID = urlParams.get('fileID');

  const { theme } = useTheme();

  const renderRoutes = () => {
    // if (!user?.token) {
    //   return <PublicRoutes />;
    // }

    if (window.opener && !fileID) {
      window.opener.postMessage(
        JSON.stringify({
          ...user,
          ...salinaToken,
        }),
        '*',
      );
      window.close();
    }
    return <PrivateRoutes />;
  };
  const { logsParameter, setLogsParameter } = useLogStore();

  const fetchData = useCallback(async () => {
    try {
      await axios
        .get<IIPInfoResponse>('https://ipapi.co/json/')
        .then((response) => {
          setLogsParameter(response.data);
        });
    } catch (error: any) {
      // eslint-disable-next-line no-console
      console.error(error);
    }
  }, []);

  useEffect(() => {
    if (!logsParameter) {
      fetchData();
    }
  }, [logsParameter]);

  if (!user.token && !user._id) {
    window.location.href = AUTH_ROUTES.LOGIN;
    return null;
  }

  return (
    <Provider>
      <BrowserRouter>
        {/* <StagewiseToolbar config={{ plugins: [ReactPlugin] }} /> */}
        <Routes>
          <Route path="*" element={renderRoutes()} />
        </Routes>

        {modalConfig.modalOpen && (
          <Modal
            open={modalConfig.modalOpen}
            className={modalConfig.modalClass || 'w-[46rem] px-6 pb-8 pt-4'}
            onClose={() => closeModal(modalConfig)}
            children={modalConfig.modalChildren}
            closeButtonClassName={modalConfig.modalButtonClassName}
          />
        )}

        <AlertDialog open={share.shareModalOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogDescription
                className={cn(
                  'flex items-start gap-4',
                  theme !== 'light' && 'text-text-paragraph',
                )}
              >
                <AiFillInfoCircle className="-mt-3.5 flex text-[50px] text-[#faad14]" />
                {chatLang.share}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <Button
                id="cancel-button-alert"
                variant="outline"
                onClick={() => setShare({ ...share, shareModalOpen: false })}
              >
                Cancel
              </Button>
              <Button
                id="share-button-alert"
                onClick={() => {
                  setShare({ ...share, shareModalOpen: false });
                }}
              >
                Got it!
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </BrowserRouter>
    </Provider>
  );
};

export default App;
