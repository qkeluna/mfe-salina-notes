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
import { useMutation } from 'react-query';
import { useEffect, useState } from 'react';
import { useNotes } from '@/dataServices/salina/getNotes';
import { useNotesStore } from '@/zustand/stores/notesStore';
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { useInView } from 'react-intersection-observer';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { toastLang } from '@/lib/lang/toastLang';
import { toast } from '@/components/ui/use-toast';
import NotesCardSkeleton from '../Skeletons/NotesCardSkeleton';
import SingleNoteCard from './SingleNoteCard';
import SingleNoteChip from '../MakeWithAi/SingleNoteChip';
import EmptyDashboard from '../EmptyDashboard/EmptyDashboard';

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
  const { getNotes, createNote } = useNotes();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const makewithairoute = pathname.includes('makewithai');
  const chatroute = pathname.includes('chat');
  const documentroute = pathname.includes('document');
  const {
    mutateAsync: getNotesMutation,
    isLoading,
    isSuccess,
  } = useMutation(getNotes);
  const { mutateAsync: createNoteMutation, isLoading: isCreatingNewNote } =
    useMutation(createNote);
  const { noteId } = useParams();
  const [____, setIsRefetchLoading] = useState(false);

  const { notes, setNotes, setToggleView, notesMeta, setNotesMeta } =
    useNotesStore();
  const totalPages = Math.ceil(notesMeta?.total / notesMeta?.per_page);
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('query');
  const sortQuery = searchParams.get('sort');
  const pageQuery = searchParams.get('page');

  /**
   * Retrieves the sort title from session storage.
   * @returns {string|null} The sort title or null if not found.
   */
  const getSortTitle = () => {
    const item = sessionStorage.getItem('sort-params');
    if (item) {
      return JSON.parse(item);
    }
    return null;
  };

  const sortTitle = getSortTitle();
  const [page, setPage] = useState(1);

  /**
   * Fetches notes based on search and sort criteria.
   */
  const handleFetchNotes = () => {
    const payload = {
      ...(searchQuery && { search: searchQuery }),
      ...(sortTitle && { sort: sortTitle }),
      limit: 16,
    };

    getNotesMutation(payload, {
      onSuccess: (res) => {
        setPage(1);
        setNotesMeta(res.metadata);
        setNotes(res.data);
      },
      onError: () => {
        // console.log('ERROR');
      },
    });
  };

  /**
   * Fetches the next page of notes.
   */
  const handleFetchNextPage = () => {
    setIsRefetchLoading(true);
    const payload = {
      ...(searchQuery && { search: searchQuery }),
      ...(sortTitle && { sort: sortTitle }),
      limit: 12,
    };

    if (page) {
      // @ts-ignore
      payload.page = page;
    }

    getNotesMutation(payload, {
      onSuccess: (res) => {
        setNotesMeta(res.metadata);
        setNotes([...notes, ...res.data]);
        setIsRefetchLoading(false);
      },
      onError: () => {
        // console.log('ERROR');
      },
    });
  };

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
        handleFetchNotes();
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
    if (!noteId) {
      handleFetchNotes();
    }
  }, [searchQuery, sortQuery, pageQuery, sortTitle]);

  const { ref, inView } = useInView();

  useEffect(() => {
    if (inView && page < totalPages) {
      setPage((prev) => prev + 1);
    }

    const newPageInterval = setInterval(() => {
      if (inView && page < totalPages) {
        setPage((prev) => prev + 1);
      }
    }, 1000);

    return () => {
      clearInterval(newPageInterval);
    };
  }, [inView, page, totalPages]);

  useEffect(() => {
    if (page !== 1) {
      handleFetchNextPage();
    }
  }, [page]);

  return (
    <div className="w-full h-full flex flex-col gap-4  overflow-hidden">
      {/* <p className="font-semibold text-lg ">Notes</p> */}
      {notes?.length === 0 && !isLoading && isSuccess ? (
        <EmptyDashboard
          create={handleCreateNewNote}
          isLoading={isCreatingNewNote}
        />
      ) : (
        <>
          <div
            className={cn(
              'grid gap-4 pb-8',
              noteId || makewithairoute || chatroute || documentroute
                ? 'grid-cols-1 hover:overflow-y-auto scrollbar '
                : 'grid-cols-[repeat(auto-fill,minmax(300px,1fr))]',
              isPasteToNotes && 'flex flex-col gap-1 pb-0',
            )}
          >
            {/* @ts-ignore */}
            {true &&
              notes?.map((item, index) => (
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
                      refetch={() => handleFetchNotes()}
                      key={item._id}
                    />
                  )}
                </div>
              ))}
          </div>

          {(page < totalPages ||
            totalPages === 0 ||
            Number.isNaN(totalPages)) && (
            <div className="-mt-8">
              {makewithairoute && isPasteToNotes && (
                <div className="flex flex-col gap-2 w-full -mt-6">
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
                ref={ref}
                className={cn(
                  'grid-cols-[repeat(auto-fit,minmax(380px,1fr))] grid gap-4',
                  (chatroute || documentroute) &&
                    'grid-cols-[repeat(auto-fit,minmax(300px,1fr))]',
                )}
              >
                {Array.from({ length: 9 }, (_, index) => (
                  <NotesCardSkeleton key={`skeleton-${index}`} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AllNotes;
