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
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/use-toast';
import { useNotes } from '@/dataServices/salina/getNotes';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { useMutation, useQueryClient } from 'react-query';
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import ShuffleLoadAnimation from '../AnimatedLoader/ShuffleLoadAnimation';
import EmptyDashboard from '../EmptyDashboard/EmptyDashboard';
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

  const { pathname } = useLocation();
  const navigate = useNavigate();
  const makewithairoute = pathname.includes('makewithai');
  const chatroute = pathname.includes('chats');
  const documentroute = pathname.includes('document');
  const { mutateAsync: createNoteMutation, isLoading: isCreatingNewNote } =
    useMutation(createNote);

  const { noteId } = useParams();
  const {
    setToggleView,
    setNotes,
    notes: notesStore,
    setSelectedNote,
  } = useNotesStore();
  const { folder } = useFolderStore();

  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('query');

  const { ref, inView } = useInView();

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
    keyName: 'all_notes',
    payload: {
      ...(searchQuery && { search: searchQuery }),
      ...(sortTitle && { sort: sortTitle }),
      sort: sortTitle || 'date-updated-desc',
      limit: 12,
    },
    isEnabled: !noteId,
  });

  const notes = infiniteNotesData?.pages.flatMap((page) => page.data) ?? [];

  /**
   * Creates a new note with default content.
   */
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
        navigate(`/notes/${res.data._id}`);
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
      // console.log('fetch');
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, isLoading]);

  // useEffect(() => {
  //   refetch();
  // }, [refetch]);

  useEffect(() => {
    if (notes.length > 0 && notesStore.length === 0) {
      setNotes(notes);
    }
  }, [notes, setNotes]);

  useEffect(() => {
    const handleRefetch = () => {
      refetch();
    };

    window.addEventListener('refetchNotes', handleRefetch);
    return () => window.removeEventListener('refetchNotes', handleRefetch);
  }, [refetch]);

  if (isLoading || (isRefetching && !isFetchingNextPage)) {
    return (
      <div className={cn('h-full', isPasteToNotes && 'h-[30rem]')}>
        {makewithairoute && isPasteToNotes && (
          <div className="flex w-full flex-col gap-2">
            {Array.from({ length: notes.length }, (_, index) => (
              <Skeleton
                progressAnimate
                className="h-10 w-full"
                key={`skeleton-${index}`}
              />
            ))}
          </div>
        )}

        <div
          className={cn(
            'flex h-[calc(100vh-15rem)] w-full flex-col items-center justify-center space-y-6',
            !folder.hasFolders && 'h-[calc(100vh-30rem)]',
          )}
        >
          <ShuffleLoadAnimation />
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex h-full w-full flex-col gap-4',
        isPasteToNotes && 'h-[30rem]',
      )}
    >
      {/* <p className="font-semibold text-lg ">Notes</p> */}
      {notes?.length === 0 && !isLoading ? (
        <EmptyDashboard
          create={handleCreateNewNote}
          isLoading={isCreatingNewNote}
        />
      ) : (
        <>
          <div
            className={cn(
              'grid gap-4', // pb-8
              noteId || makewithairoute || chatroute || documentroute
                ? 'grid-cols-1 overflow-hidden hover:overflow-y-auto'
                : 'scrollbar grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
              isPasteToNotes && 'flex flex-col gap-1 pb-0',
              !isFetchingNextPage && 'pb-8',
            )}
          >
            {/* @ts-ignore */}
            {true &&
              notes.map((item, index) => (
                <div key={`${item}-${index}`}>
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
                </div>
              ))}
          </div>

          {hasNextPage && (
            <>
              {/* Intersection Observer trigger */}
              <div ref={ref} className="h-1" />

              {/* Loading indicator */}
              {isFetchingNextPage && (
                <div
                  className={cn(
                    'grid grid-cols-[repeat(auto-fit,minmax(380px,1fr))] gap-4',
                    (chatroute || documentroute) &&
                      'grid-cols-[repeat(auto-fit,minmax(300px,1fr))]',
                  )}
                >
                  {Array.from({ length: 4 }, (_, index) => (
                    <NotesCardSkeleton
                      key={`skeleton-${index}`}
                      duration={Math.floor(Math.random() * 4) + 1}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};

export default AllNotes;
