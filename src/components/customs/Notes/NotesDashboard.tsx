import { useParams, useSearchParams } from 'react-router-dom';

import AllNotes from './AllNotes';
import AllFolders from '../MyFiles/AllFolders';

const NotesDashboard = () => {
  const [searchParams] = useSearchParams();

  const typeFromParams = searchParams.get('type');
  const { noteId } = useParams();

  return (
    <>
      {/* FOLDERS */}

      {!noteId && <AllFolders folderType="notes" />}
      {/* {!noteId && <AllNotesFolder />} */}

      {/* FILES */}
      {typeFromParams !== 'folders' && (
        <div className="scrollbar mt-6 overflow-y-auto">
          <AllNotes />
        </div>
      )}
    </>
  );
};

export default NotesDashboard;
