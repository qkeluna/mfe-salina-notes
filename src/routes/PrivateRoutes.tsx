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
        <Route path="/" element={<Navigate to={MAIN_ROUTES.NOTES} />} />

        <Route path={MAIN_ROUTES.NOTES} element={<Notes />}>
          <Route index element={<NotesDashboard />} />
          <Route path=":noteId" element={<WithActiveNote />} />
          <Route path="folders">
            <Route path=":folderIdPath" element={<NotesFileView />}>
              <Route path=":noteId" element={<WithActiveNote />} />
            </Route>
          </Route>
        </Route>
        <Route path="/*" element={<Navigate to={MAIN_ROUTES.NOTES} />} />
      </Routes>
    </MainpageLayout>
  );
};

export default PrivateRoutes;
