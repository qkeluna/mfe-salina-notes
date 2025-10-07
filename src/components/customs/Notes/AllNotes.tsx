/**
 * AllNotes component fetches and displays a list of notes.
 *
 * @param {Object} props - Component properties.
 * @param {boolean} [props.isPasteToNotes] - Indicates if notes are pasted.
 * @param {string} [props.contents] - The content of the notes.
 * @param {boolean} [props.isContextMenu] - Indicates if the context menu is open.
 * @param {boolean} [props.isTranslate] - Indicates if translation is enabled.
 */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-plusplus */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import { toast } from '@/components/ui/use-toast';
import { useFolderService } from '@/dataServices/bebot/folder';
import { useNotes } from '@/dataServices/salina/getNotes';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  containerVariants,
  slideUpVariants,
  computeDelay,
} from '@/lib/animations';
import { CgFileDocument } from 'react-icons/cg';
import { useInView } from 'react-intersection-observer';
import { useMutation, useQueryClient } from 'react-query';
import Masonry, { ResponsiveMasonry } from 'react-responsive-masonry';
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import ShuffleLoadAnimation from '../AnimatedLoader/ShuffleLoadAnimation';
import EmptyDashboard from '../EmptyDashboard/EmptyDashboard';
import EmptySearch from '../EmptySearch/EmptySearch';
import SingleNoteChip from '../MakeWithAi/SingleNoteChip';
import NotesCardSkeleton from '../Skeletons/NotesCardSkeleton';
import SingleNoteCard from './SingleNoteCard';

interface Props {
  isPasteToNotes?: boolean;
  contents?: string;
  isContextMenu?: boolean;
  isTranslate?: boolean;
}

const AllNotes = ({
  isPasteToNotes,
  contents,
  isContextMenu,
  isTranslate,
}: Props) => {
  const { createNote, getInfiniteNotes } = useNotes();
  const { getFolders } = useFolderService();
  const { modalConfig } = useMainStore(['modalConfig']);

  const { pathname } = useLocation();
  const navigate = useNavigate();
  const makewithairoute = pathname.includes('makewithai');
  const chatroute = pathname.includes('chats');
  const documentroute = pathname.includes('document');
  const { mutateAsync: createNoteMutation, isLoading: isCreatingNewNote } =
    useMutation(createNote);

  const { noteId, folderIdPath } = useParams();
  const {
    setToggleView,
    setNotes,
    notes: notesStore,
    setSelectedNote,
  } = useNotesStore();
  const { folder, setFolder } = useFolderStore();

  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('query');

  const { ref, inView } = useInView();
  const [isFirstPageAnimationsComplete, setIsFirstPageAnimationsComplete] =
    useState(false);

  // Fetch folder data when folderIdPath is present
  const { data: foldersData, refetch: singleFolderRefetch } = getFolders(
    {
      _id: folderIdPath,
      limit: 20,
      folder_type: 'notes',
    },
    !!folderIdPath,
  );

  /**
   * Retrieves the sort title from session storage.
   * @returns {string|null} The sort title or null if not found.
   */
  const getSortTitle = () => {
    const item = sessionStorage.getItem('sort-params');
    if (item) {
      const parsedItem = JSON.parse(item);
      return parsedItem || 'date-updated-desc';
    }
    return 'date-updated-desc';
  };

  const sortTitle = getSortTitle();

  const {
    data: infiniteNotesData,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch,
    isRefetching,
  } = getInfiniteNotes({
    keyName: folderIdPath ? 'folder_notes' : 'all_notes',
    payload: {
      ...(searchQuery && { search: searchQuery }),
      ...(sortTitle && { sort: sortTitle }),
      ...(folderIdPath && { folder_id: folderIdPath }),
      sort: sortTitle || 'date-updated-desc',
      limit: 12,
    },
    isEnabled: !noteId,
  });

  const notes = infiniteNotesData?.pages.flatMap((page) => page.data) ?? [];

  // Calculate stagger delay using modulo to restart per page
  const calculatePageBasedDelay = (globalIndex: number) => {
    const itemsPerPage = 12; // From the limit in getInfiniteNotes
    const itemIndexInPage = globalIndex % itemsPerPage;
    return computeDelay(itemIndexInPage);
  };

  // Creates a new note with default content
  const handleCreateNewNote = () => {
    const payload = {
      title: '',
      content: 'Write Something Here',
      tags: [],
      article_url: '',
      article_publish_date: '',
    };
    createNoteMutation(payload, {
      onSuccess: (res) => {
        setSelectedNote(res.data);
        queryClient.invalidateQueries('all_notes');
        queryClient.invalidateQueries('folder_notes');
        if (folderIdPath) {
          navigate(`/notes/folders/${folderIdPath}/${res.data._id}`);
        } else {
          navigate(`/notes/${res.data._id}`);
        }
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'New note successfully created!',
        });
      },
      onError: () => {
        toast({
          variant: 'destructive',
          title: toastLang.success,
          description: 'Something went wrong',
        });
      },
    });
  };

  // Handle folder data when in folder view
  useEffect(() => {
    if (folderIdPath && foldersData?.data?.length) {
      try {
        const currentFolder = foldersData.data.find(
          (folderItem) => folderItem._id === folderIdPath,
        );

        if (currentFolder) {
          setFolder({
            folderName: currentFolder.folder_name!,
            refetch: singleFolderRefetch,
          });
        }
      } catch (ex) {
        navigate('/notes');
      }
    }
  }, [foldersData, folderIdPath, setFolder, singleFolderRefetch, navigate]);

  useEffect(() => {
    if (searchQuery || sortTitle) {
      refetch();
    }
    if (!searchQuery) {
      refetch();
    }
  }, [searchQuery, sortTitle]);

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage && !isLoading) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, isLoading]);

  useEffect(() => {
    if (notes.length > 0 && notesStore.length === 0) {
      setNotes(notes);
    }
  }, [notes, setNotes]);

  // Reset animation state when data changes (search, folder change, etc.)
  useEffect(() => {
    setIsFirstPageAnimationsComplete(false);
  }, [searchQuery, folderIdPath, sortTitle]);

  // Calculate when first page animations are complete
  useEffect(() => {
    if (notes.length > 0 && !isFirstPageAnimationsComplete) {
      // Calculate total animation duration: max delay + animation duration
      const itemsPerPage = 12;
      const firstPageItemCount = Math.min(itemsPerPage, notes.length);
      const maxDelay = computeDelay(firstPageItemCount - 1); // Last item's delay in first page
      const animationDuration = 0.42; // Duration from motion.div
      const totalDuration = (maxDelay + animationDuration) * 1000; // Convert to milliseconds

      const timer = setTimeout(() => {
        setIsFirstPageAnimationsComplete(true);
      }, totalDuration);

      return () => clearTimeout(timer);
    }
    return undefined;
  }, [notes.length, isFirstPageAnimationsComplete]);

  useEffect(() => {
    const handleRefetch = () => {
      refetch();
    };

    window.addEventListener('refetchNotes', handleRefetch);
    return () => window.removeEventListener('refetchNotes', handleRefetch);
  }, [refetch]);

  if (isLoading || (isRefetching && !isFetchingNextPage)) {
    return (
      <div
        className={cn(
          'flex h-full flex-col items-center justify-center',
          isPasteToNotes && 'h-[30rem]',
        )}
      >
        <ShuffleLoadAnimation />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex h-full w-full flex-col gap-4',
        isPasteToNotes && 'h-[30rem]',
        noteId && 'px-4',
      )}
    >
      {notes?.length === 0 && !isLoading ? (
        // If user has searched but no results found, show EmptySearch
        searchQuery ? (
          <motion.div variants={slideUpVariants}>
            <EmptySearch
              title="No notes found"
              description={`We couldn't find any notes matching your search.\n Try searching by note title or content keywords, or clear your search to see all notes.`}
            />
          </motion.div>
        ) : folderIdPath ? (
          // If user searched in folder but no results found, show EmptySearch
          searchQuery ? (
            <motion.div variants={slideUpVariants}>
              <EmptySearch
                title="No notes found"
                description={`We couldn't find any notes matching your search in this folder.\nTry different keywords or clear your search to see all notes in this folder.`}
              />
            </motion.div>
          ) : (
            <motion.div
              className="flex h-full w-full flex-col items-center justify-center gap-4"
              variants={slideUpVariants}
            >
              <div className="rounded-full bg-gray-500 p-6">
                <CgFileDocument className="h-8 w-8 text-black" />
              </div>
              <div className="flex flex-col items-center gap-2">
                <p className="font-semibold">No notes created</p>
                <p>
                  You don't have any notes in this folder yet. Start creating
                  content.
                </p>
              </div>
            </motion.div>
          )
        ) : (
          <motion.div variants={slideUpVariants}>
            <EmptyDashboard
              create={handleCreateNewNote}
              isLoading={isCreatingNewNote}
            />
          </motion.div>
        )
      ) : (
        <div>
          <ResponsiveMasonry
            className="w-full"
            columnsCountBreakPoints={{
              350: 1,
              750: noteId ? 1 : 2,
              1080: noteId ? 1 : 3,
              1400: noteId ? 1 : 4,
            }}
          >
            <Masonry gutter="1rem">
              {/* @ts-ignore */}
              {true &&
                notes.map((item, index) => (
                  <motion.div
                    className={cn(
                      '',
                      index === notes.length - 1 && noteId && 'mb-2',
                    )}
                    key={`${item}-${index}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.42,
                      ease: 'easeOut',
                      delay: calculatePageBasedDelay(index),
                    }}
                  >
                    {isPasteToNotes ? (
                      <SingleNoteChip
                        item={item}
                        key={item._id}
                        contents={contents}
                        isContextMenu={isContextMenu}
                        isTranslate={isTranslate}
                      />
                    ) : (
                      <SingleNoteCard
                        item={item}
                        toggle={setToggleView}
                        refetch={() => refetch()}
                        key={item._id}
                      />
                    )}
                  </motion.div>
                ))}
            </Masonry>
          </ResponsiveMasonry>

          {hasNextPage && (
            <>
              {/* Intersection Observer trigger */}
              <div ref={ref} className="h-1" />

              {/* Loading indicator - only show after first page animations complete */}
              {isFetchingNextPage && isFirstPageAnimationsComplete && (
                <ResponsiveMasonry
                  className="w-full"
                  columnsCountBreakPoints={{
                    350: 1,
                    750: noteId ? 1 : 2,
                    1080: noteId ? 1 : 3,
                    1400: noteId ? 1 : 4,
                  }}
                >
                  <Masonry gutter="1rem" className="mt-4">
                    {Array.from({ length: 4 }, (_, index) => (
                      <NotesCardSkeleton
                        key={`skeleton-${index}`}
                        duration={Math.floor(Math.random() * 4) + 1}
                      />
                    ))}
                  </Masonry>
                </ResponsiveMasonry>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default AllNotes;
