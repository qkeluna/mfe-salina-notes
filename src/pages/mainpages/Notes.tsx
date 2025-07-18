/**
 * Notes component manages the display and interaction of notes and folders.
 * It provides functionalities to create, sort, and manage notes and folders.
 *
 * @component
 * @returns {JSX.Element} The rendered component.
 */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/no-array-index-key */
/* eslint-disable no-nested-ternary */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { ArrowDownHalfTriangle } from '@/assets/icons';
import Folder2 from '@/assets/icons/Folder2';
import Note from '@/assets/icons/Note';
import DropdownSort from '@/components/customs/Agents/DropdownSort/DropdownSort';
import CreateUpdateFolder from '@/components/customs/MyFiles/CreateUpdateFolder';
import DeleteModal from '@/components/customs/MyFiles/DeleteModal';
import FolderMenus from '@/components/customs/MyFiles/FolderMenus';
import Searchbar from '@/components/customs/MyFiles/Searchbar';
import ActiveNoteCard from '@/components/customs/Notes/ActiveNoteCard';
import NoteSortComponent from '@/components/customs/Notes/NoteSortComponent';
import { Button } from '@/components/ui';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumbs';
import { toast } from '@/components/ui/use-toast';
import { useNotes } from '@/dataServices/salina/getNotes';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { SlashIcon } from '@radix-ui/react-icons';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { Outlet, useNavigate, useParams } from 'react-router-dom';

const Notes = () => {
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { folder, resetFolder } = useFolderStore();
  const queryClient = useQueryClient();
  const { folderIdPath, noteId } = useParams();
  const [shouldFetchNotes, setShouldFetchNotes] = useState(false);

  const { setToggleView, notes, setSelectedNote } = useNotesStore();
  const navigate = useNavigate();

  const { createNote, getInfiniteNotes } = useNotes();
  const { mutateAsync: createNoteMutation, isLoading: isCreatingNewNote } =
    useMutation(createNote);

  /**
   * Retrieves the sort title from session storage.
   * @returns {string|null} The sort title or null if not found.
   */
  const getSortTitle = () => {
    const item = sessionStorage.getItem('sort-params');
    if (item) {
      const parsedItem = JSON.parse(item);
      return parsedItem || null;
    }
    return null;
  };

  const sortTitle = getSortTitle();

  /**
   * Maps query string to a human-readable sort order.
   * @param {string} query - The query string.
   * @returns {string} The sort order.
   */
  const paramsTitle = (query: string | null) => {
    if (!query) return 'Sort';

    let sortOrder;

    switch (query) {
      case 'title-asc':
        sortOrder = 'A-Z';
        break;

      case 'title-desc':
        sortOrder = 'Z-A';
        break;

      case 'date-created-desc':
        sortOrder = 'Latest';
        break;

      case 'date-created-asc':
        sortOrder = 'Oldest';
        break;

      case 'date-updated-desc':
        sortOrder = 'Last Updated';
        break;

      default:
        sortOrder = 'Sort';
    }

    return sortOrder;
  };

  const { refetch } = getInfiniteNotes({
    keyName: 'notes_list',
    payload: {
      ...(sortTitle && { sort: sortTitle }),
      ...(folderIdPath && { folder_id: folderIdPath }),
    },
    isEnabled: shouldFetchNotes,
  });

  const handleCreateNewNote = () => {
    const payload = {
      title: 'Untitled Note',
      content: 'Write Something Here',
      tags: [],
      article_url: '',
      article_publish_date: '',
    };
    setShouldFetchNotes(true);
    createNoteMutation(payload, {
      onSuccess: (res) => {
        refetch();
        setSelectedNote(res.data);
        navigate(`/notes/${res.data._id}`);
        setShouldFetchNotes(false);
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'New note successfully created!',
        });
      },
      onError: () => {
        setShouldFetchNotes(false);
        toast({
          variant: 'destructive',
          title: toastLang.success,
          description: 'Something went wrong',
        });
      },
    });
  };

  useEffect(() => {
    resetFolder();
  }, []);

  return (
    <div className="p-0 w-full rounded-lg h-[calc(100vh-58px)] text-text-paragraph">
      <div className="flex flex-row flex-1 h-full gap-4">
        <div className={`${noteId ? 'w-[36%]' : 'w-[100%]'} flex flex-col`}>
          <div
            className={`bg-input-and-foreground-main pl-6 h-full rounded-lg flex flex-col gap-6   ${
              noteId
                ? 'w-full overflow-hidden h-[100vh] rounded-lg'
                : 'w-full   '
            } `}
          >
            <div className="flex gap-4 flex-col mt-6">
              <div className="flex justify-between bg-red-500/0 items-center h-[2.5rem] gap-4 max-[455px]:flex-wrap ">
                <Breadcrumb>
                  <BreadcrumbList
                    className={cn('flex items-center', folderIdPath && 'gap-4')}
                  >
                    <BreadcrumbItem className="flex w-fit">
                      <BreadcrumbLink
                        className={cn(
                          'text-2xl font-semibold text-text-paragraph cursor-default',
                          folderIdPath &&
                            'cursor-pointer text-xl text-textPrimary-500 hover:underline',
                          noteId && 'cursor-pointer',
                        )}
                        onClick={() => {
                          if ((folderIdPath && folder.folderName) || noteId) {
                            navigate('/notes');
                          }
                        }}
                      >
                        My Notes
                      </BreadcrumbLink>
                    </BreadcrumbItem>

                    <BreadcrumbSeparator>
                      {folderIdPath && folder.folderName ? (
                        <SlashIcon className="text-textPrimary-500" />
                      ) : (
                        ''
                      )}
                    </BreadcrumbSeparator>
                    <BreadcrumbItem className="flex gap-2">
                      <BreadcrumbLink className="truncate max-w-[20rem] text-xl font-semibold hover:underline cursor-default bg-red-500/0">
                        {folderIdPath ? folder.folderName : ''}
                      </BreadcrumbLink>
                      <BreadcrumbLink>
                        {folderIdPath && folder.folderName && (
                          <div className="hover:bg-gray-200 rounded-full px-0.5 flex items-center">
                            <DropdownSort
                              icon={
                                <ArrowDownHalfTriangle className="w-5 text-textPrimary-500" />
                              }
                              sortChildren={
                                <FolderMenus
                                  folderName={folder.folderName}
                                  folderId={folderIdPath!}
                                  insideFolder
                                  folderType="notes"
                                />
                              }
                              buttonClassName="border-none shadow-none focus-visible:ring-slate-950/0 bg-transparent p-0 pt-1 m-0 h-full hover:bg-transparent"
                            />
                          </div>
                        )}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
                <div className="flex gap-3 h-full items-center pr-6">
                  {!noteId && (
                    <Button
                      id="create-folder-button-notes"
                      variant="outline"
                      className="px-3 text-sm font-medium rounded-lg py-1.5 bg-background-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main"
                      icon={<Folder2 className="w-4 h-4" />}
                      size="sm"
                      onClick={() =>
                        setModalConfig({
                          modalOpen: true,
                          modalChildren: (
                            <CreateUpdateFolder folderType="notes" />
                          ),
                          modalClass: 'w-[40rem] pt-4 px-6 pb-8',
                        })
                      }
                    >
                      Create Folder
                    </Button>
                  )}
                  <Button
                    id="new-note-button-notes"
                    disabled={isCreatingNewNote}
                    variant="default"
                    size="sm"
                    className="px-3 text-sm font-medium py-1.5 rounded-lg"
                    icon={
                      // <MdOutlineStickyNote2 className="text-white text-xl" />
                      <Note className="w-5 h-5 text-white" />
                    }
                    onClick={() => handleCreateNewNote()}
                  >
                    New Note
                  </Button>
                </div>
              </div>
              <div
                className={`flex gap-2 pr-6 items-center ${
                  noteId
                    ? 'w-full justify-between'
                    : 'max-[455px]:flex-wrap max-[455px]:mt-[44px]'
                }`}
              >
                <div className={noteId ? 'w-[85%]' : 'max-[455px]:w-full'}>
                  <Searchbar
                    className={cn(
                      'bg-background-main text-text-paragraph',
                      noteId ? 'w-full' : 'max-[455px]:w-full',
                    )}
                  />
                </div>

                <DropdownSort
                  buttonClassName={cn(
                    'bg-background-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main w-fit',
                  )}
                  buttonChildClass="justify-start"
                  name={paramsTitle(sortTitle) || 'Sort'}
                  sortChildren={<NoteSortComponent />}
                />
              </div>
            </div>

            <DeleteModal />

            <div
              className={`${noteId && 'hover:overflow-y-auto scrollbar'} overflow-y-auto scrollbar -mt-2 pr-3.5`}
            >
              <Outlet />
            </div>
          </div>
        </div>
        <motion.div
          initial={{
            width: '0%',
          }}
          animate={{
            width: noteId ? '75%' : '0%',
          }}
          transition={{
            duration: noteId ? 0.3 : 0,
          }}
          className="flex flex-col"
        >
          {noteId && (
            <ActiveNoteCard
              noteid={noteId}
              close={() => {
                queryClient.invalidateQueries('all_notes');
                setToggleView(false);
                setSelectedNote(undefined);
                if (!folderIdPath) {
                  navigate('/notes');
                } else {
                  navigate(`/notes/folders/${folderIdPath}`);
                }
              }}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Notes;
