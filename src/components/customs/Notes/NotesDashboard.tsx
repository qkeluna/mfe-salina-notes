import { useParams, useSearchParams } from 'react-router-dom';

import AllFolders from '../MyFiles/AllFolders';
import AllNotes from './AllNotes';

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
