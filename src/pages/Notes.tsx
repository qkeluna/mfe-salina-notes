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
import '@/styles/scrollbar.css';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { SlashIcon } from '@radix-ui/react-icons';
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
    if (!query) return 'Sort'; // Return "Sort" when no query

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
        sortOrder = 'Sort'; // Show "Sort" for default sort option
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
    <div className="p-0 w-full rounded-lg text-text-paragraph">
      <div className="flex flex-row flex-1">
        <div
          className={`${
            noteId
              ? 'w-[30%] bg-input-and-foreground-main rounded-md'
              : 'w-full pt-1'
          } flex flex-col`}
        >
          <div
            className={`bg-input-and-foreground-main h-[99vh] rounded-lg flex flex-col gap-[24px] ${
              noteId ? '' : 'w-full pl-6'
            }`}
          >
            <div className={`${noteId ? 'px-6 pt-6' : ''}`}>
              <div className="flex gap-4 flex-col mt-6">
                <div className="flex justify-between bg-red-500/0 items-center h-[2.5rem] gap-4 max-[455px]:flex-wrap">
                  <Breadcrumb>
                    <BreadcrumbList
                      className={cn(
                        'flex items-center',
                        folderIdPath && 'gap-4',
                      )}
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
                  {noteId && (
                    <Button
                      id="new-note-button-notes"
                      disabled={isCreatingNewNote}
                      variant="default"
                      size="sm"
                      className="px-3 text-sm font-medium py-1.5 rounded-md"
                      icon={<Note className="w-5 h-5 text-white" />}
                      onClick={() => handleCreateNewNote()}
                    >
                      New Note
                    </Button>
                  )}
                </div>
                <div
                  className={`flex items-center justify-between ${
                    noteId
                      ? 'w-full'
                      : 'max-[455px]:flex-wrap max-[455px]:mt-[44px] pr-4'
                  }`}
                >
                  <div
                    className={
                      noteId ? 'w-[85%] pr-2' : 'max-[455px]:w-full pr-2'
                    }
                  >
                    <Searchbar
                      className={cn(
                        'bg-background-main text-text-paragraph',
                        noteId ? 'w-full' : 'max-[455px]:w-full',
                      )}
                    />
                  </div>

                  <DropdownSort
                    buttonClassName={cn(
                      'bg-background-main rounded-lg hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main w-fit',
                    )}
                    buttonChildClass="justify-start"
                    name={paramsTitle(sortTitle) || 'Sort'}
                    sortChildren={<NoteSortComponent />}
                  />

                  <div className="flex gap-2 h-full items-center ml-auto">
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
                    {!noteId && (
                      <Button
                        id="new-note-button-notes"
                        disabled={isCreatingNewNote}
                        variant="default"
                        size="sm"
                        className="px-4 text-sm font-medium py-1.5 rounded-md"
                        icon={<Note className="w-5 h-5 text-white" />}
                        onClick={() => handleCreateNewNote()}
                      >
                        New Note
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              <DeleteModal />
            </div>

            <div className={`${noteId ? 'px-5' : ''} mt-3 scrollbar`}>
              <Outlet />
            </div>
          </div>
        </div>
        {noteId && (
          <div className="w-[80%] flex flex-col border-l border-home-card overflow-y-auto scrollbar">
            {/* ActiveNoteCard component or content */}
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
          </div>
        )}
      </div>
    </div>
  );
};

export default Notes;
