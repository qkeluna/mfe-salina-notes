import { GoogleOAuthProvider } from '@react-oauth/google';
import React from 'react';
import WebsocketProvider from './components/customs/Wrappers/WebsocketProvider';
import { ThemeProvider } from './components/ui/theme-provider';
import { CONFIG } from './config/config';
import QueryClientProvider from './providers/QueryClientProvider';

const Provider = ({ children }: { children: React.ReactNode }) => {
  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <QueryClientProvider>
        <GoogleOAuthProvider clientId={CONFIG.GOOGLE_CLIENT_ID}>
          <WebsocketProvider>{children}</WebsocketProvider>
        </GoogleOAuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};

export default Provider;
