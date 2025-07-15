/**
 * WithActiveNote component conditionally renders either the AllNotesFolder or AllNotes component
 * based on the presence of a noteId in the URL parameters and the type query parameter.
 *
 * @component
 * @returns {JSX.Element} The rendered component.
 */
import { useParams, useSearchParams } from 'react-router-dom';
import AllNotes from './AllNotes';
import AllNotesFolder from './AllNotesFolder';

const WithActiveNote = () => {
  const [searchParams] = useSearchParams();

  const typeFromParams = searchParams.get('type');
  const { noteId } = useParams();

  return (
    <>
      {/* FOLDERS */}
      {!noteId && <AllNotesFolder />}

      {/* FILES */}
      {typeFromParams !== 'folders' && (
        <div className="mt-2">
          <AllNotes />
        </div>
      )}
    </>
  );
};

export default WithActiveNote;
