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
import { useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { Outlet, useNavigate, useParams } from 'react-router-dom';

const Notes = () => {
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { folder, resetFolder } = useFolderStore();
  const queryClient = useQueryClient();
  const { folderIdPath, noteId } = useParams();
  const [shouldFetchNotes, setShouldFetchNotes] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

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

  // Handle scroll events to show/hide border
  useEffect(() => {
    const handleScroll = () => {
      if (scrollContainerRef.current) {
        const { scrollTop } = scrollContainerRef.current;
        setIsScrolled(scrollTop > 0);
      }
    };

    const scrollContainer = scrollContainerRef.current;
    if (scrollContainer) {
      scrollContainer.addEventListener('scroll', handleScroll);
      return () => scrollContainer.removeEventListener('scroll', handleScroll);
    }
    return undefined;
  }, []);

  return (
    <div className="h-full w-full rounded-lg p-0 text-text-paragraph">
      <div className="flex h-full flex-1 flex-row">
        <div
          className={cn(
            'flex h-full w-full flex-col',
            noteId &&
              'w-full max-w-[30%] rounded-md bg-input-and-foreground-main',
          )}
        >
          <div
            className={cn(
              'flex h-full w-full flex-col gap-2 space-y-[1rem] overflow-y-auto overflow-x-hidden rounded-lg bg-input-and-foreground-main py-4',
              noteId && 'h-[calc(100vh-1rem)] overflow-hidden pb-0',
              !noteId && 'scrollbar px-6',
            )}
          >
            <div className={cn('', noteId && 'px-6')}>
              <div className="flex flex-col gap-4">
                <div className="flex h-[2.5rem] items-center justify-between gap-4 bg-red-500/0 max-[455px]:flex-wrap">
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
                            'cursor-default text-2xl font-semibold text-text-paragraph',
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
                        <BreadcrumbLink className="max-w-[20rem] cursor-default truncate bg-red-500/0 text-xl font-semibold hover:underline">
                          {folderIdPath ? folder.folderName : ''}
                        </BreadcrumbLink>
                        <BreadcrumbLink>
                          {folderIdPath && folder.folderName && (
                            <div className="flex items-center rounded-full px-0.5 hover:bg-gray-200">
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
                      className="rounded-md px-3 py-1.5 text-sm font-medium"
                      icon={<Note className="h-5 w-5 text-white" />}
                      onClick={() => handleCreateNewNote()}
                    >
                      New Note
                    </Button>
                  )}
                </div>

                <div
                  className={cn(
                    'flex items-center justify-between',
                    noteId
                      ? 'w-full'
                      : 'max-[455px]:mt-[44px] max-[455px]:flex-wrap',
                  )}
                >
                  <div
                    className={cn(
                      'flex items-center justify-between gap-2',
                      noteId ? 'w-full' : 'max-[455px]:w-full',
                    )}
                  >
                    <Searchbar
                      className={cn(
                        'bg-background-main text-text-paragraph',
                        noteId ? 'w-full' : 'max-[455px]:w-full',
                      )}
                      parentClassName="w-full"
                    />
                    <DropdownSort
                      buttonClassName={cn(
                        'bg-background-main rounded-lg hover:bg-hover-main text-text-paragraph hover:text-text-paragraph border-stroke-main w-fit focus-visible:ring-0 focus-visible:outline-none focus-visible:ring-invisible',
                      )}
                      buttonChildClass="justify-start"
                      name={paramsTitle(sortTitle) || 'Sort'}
                      sortChildren={<NoteSortComponent />}
                    />
                  </div>

                  {!noteId && !folderIdPath && (
                    <div className="ml-auto flex h-full items-center gap-2">
                      <Button
                        id="create-folder-button-notes"
                        variant="outline"
                        className="rounded-lg border-stroke-main bg-background-main px-3 py-1.5 text-sm font-medium text-text-paragraph hover:bg-hover-main hover:text-text-paragraph"
                        icon={<Folder2 className="h-4 w-4" />}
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

                      <Button
                        id="new-note-button-notes"
                        disabled={isCreatingNewNote}
                        variant="default"
                        size="sm"
                        className="rounded-md px-4 py-1.5 text-sm font-medium"
                        icon={<Note className="h-5 w-5 text-white" />}
                        onClick={() => handleCreateNewNote()}
                      >
                        New Note
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              <DeleteModal />
            </div>

            <div
              ref={scrollContainerRef}
              className={cn(
                'mt-6',
                noteId && 'scrollbar overflow-y-auto pb-4',
                isScrolled && noteId && 'border-t border-stroke-main',
              )}
            >
              <Outlet />
            </div>
          </div>
        </div>

        {noteId && (
          <div className="scrollbar flex w-full flex-col overflow-y-auto border-l border-home-card">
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
