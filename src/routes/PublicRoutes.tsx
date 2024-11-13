import EmbedChat from '@/components/customs/Iframe/EmbedChat';
import PublicLayout from '@/layouts/PublicLayout';
import { Login, Verify } from '@/pages/auths';
import OAuth from '@/pages/auths/OAuth';
import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { Navigate, Route, Routes } from 'react-router-dom';

const PublicRoutes = () => {
  return (
    <PublicLayout>
      <Routes>
        {/* Public routes */}
        <Route path={PUBLIC_ROUTES.EMBEDED_AGENT} element={<EmbedChat />} />
        {/* Auth routes */}
        <Route path={AUTH_ROUTES.LOGIN} element={<Login />} />
        <Route path={AUTH_ROUTES.OATH} element={<OAuth />} />
        <Route path={AUTH_ROUTES.VERIFY} element={<Verify />} />
        <Route path="/*" element={<Navigate to={AUTH_ROUTES.LOGIN} />} />
      </Routes>
    </PublicLayout>
  );
};

export default PublicRoutes;
