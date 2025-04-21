/**
 * SingleNoteFolder component renders a folder item in the notes section.
 * It allows navigation to the folder's content and provides a dropdown menu for folder actions.
 *
 * @param {Object} props - Component props.
 * @param {string} props.folder_name - The name of the folder.
 * @param {string} props._id - The unique identifier of the folder.
 * @param {string} props.folderType - The type of the folder.
 * @param {string} props.folder_type - The type of the folder (alternative prop name).
 * @returns {JSX.Element} The rendered component.
 */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { ThreeVerticalDots } from '@/assets/icons';
import { IFolder } from '@/lib/typings/IBebotFolder';
import { useNavigate, useLocation } from 'react-router-dom';
import { useFolderStore } from '@/zustand/stores/folderStore';

import { useNotesStore } from '@/zustand/stores/notesStore';
import DropdownSort from '../Agents/DropdownSort/DropdownSort';
import FolderMenus from '../MyFiles/FolderMenus';

const SingleNoteFolder = ({
  folder_name,
  _id,
  folderType,
  folder_type,
}: IFolder) => {
  const location = useLocation();
  const { pathname } = location;
  const navigate = useNavigate();
  const { setFolder } = useFolderStore();
  const { setNotes } = useNotesStore();

  return (
    <div className="bg-single-folder hover:bg-hover-dropdown duration-300 pl-4 py-1 rounded-md flex justify-between items-center">
      <div
        onClick={() => {
          setFolder({ folderName: '' });
          setNotes([]);
          navigate(
            `${pathname.split('/').length > 2 ? '/notes' : pathname}/folders/${_id}`,
          );
        }}
        className="w-full h-full flex justify-between items-center cursor-pointer"
      >
        <p className="truncate cursor-pointer" title={folder_name}>
          {folder_name}
        </p>
        <DropdownSort
          icon={<ThreeVerticalDots className="w-[1rem] text-text-paragraph" />}
          sortChildren={
            <FolderMenus
              folderName={folder_name}
              folderId={_id}
              folderType={folderType || folder_type}
            />
          }
          buttonClassName="border-none shadow-none focus-visible:ring-slate-950/0 ml-auto bg-transparent hover:bg-transparent"
          disabledTooltip={false}
        />
      </div>
    </div>
  );
};

export default SingleNoteFolder;
