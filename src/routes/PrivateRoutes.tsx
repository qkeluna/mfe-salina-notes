/**
 * PrivateRoutes component defines the routing structure for authenticated users that will use the notes MFE.
 * It includes routes for notes, folders, and specific note views.
 *
 * @component
 * @returns {JSX.Element} The rendered component.
 */
import MainpageLayout from '@/layouts/MainpageLayout';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { Navigate, Route, Routes } from 'react-router-dom';
import NotesDashboard from '@/components/customs/Notes/NotesDashboard';
import NotesFileView from '@/components/customs/Notes/NotesFileView';
import WithActiveNote from '@/components/customs/Notes/WithActiveNote';
import Notes from '@/pages/mainpages/Notes';

const PrivateRoutes = () => {
  return (
    <MainpageLayout>
      <Routes>
        {/* Redirects the root path to the main notes route */}
        <Route path="/" element={<Navigate to={MAIN_ROUTES.NOTES} />} />

        {/* Main notes route with nested routes for dashboard and active notes */}

        <Route path={MAIN_ROUTES.NOTES} element={<Notes />}>
          <Route index element={<NotesDashboard />} />
          <Route path=":noteId" element={<WithActiveNote />} />
          <Route path="folders">
            <Route path=":folderIdPath" element={<NotesFileView />}>
              <Route path=":noteId" element={<WithActiveNote />} />
            </Route>
          </Route>
        </Route>
        {/* Catch-all route to redirect any unmatched paths to the main notes route */}

        <Route path="/*" element={<Navigate to={MAIN_ROUTES.NOTES} />} />
      </Routes>
    </MainpageLayout>
  );
};

export default PrivateRoutes;
