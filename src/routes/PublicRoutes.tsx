import PublicLayout from '@/layouts/PublicLayout';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import { Navigate, Route, Routes } from 'react-router-dom';

const PublicRoutes = () => {
  return (
    <PublicLayout>
      <Routes>
        <Route path="/*" element={<Navigate to={AUTH_ROUTES.LOGIN} />} />
      </Routes>
    </PublicLayout>
  );
};

export default PublicRoutes;
