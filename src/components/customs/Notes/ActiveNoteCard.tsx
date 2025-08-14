/* eslint-disable no-nested-ternary */
/**
 * ActiveNoteCard component displays and manages the active note.
 *
 * @param {Object} props - Component properties.
 * @param {string} props.noteid - The ID of the note.
 * @param {Function} props.close - Function to close the note card.
 */

/* eslint-disable import/no-named-as-default */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react/no-danger */
/* eslint-disable react/self-closing-comp */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
// @ts-nocheck
import { useNotes } from '@/dataServices/salina/getNotes';
import { cn } from '@/lib/utils';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { motion, useElementScroll } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IoMdAdd, IoMdClose } from 'react-icons/io';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import ActiveNoteCardSkeleton from '../Skeletons/ActiveNoteCardSkeleton';
import BlockNoteContent from './BlockNoteContent';
import ChatwithNotesModal from './ChatwithNotesModal';

const ActiveNoteCard = ({ noteid, close }: any) => {
  const { selectedNote, setSelectedNote } = useNotesStore();
  const { content } = useMakeWithAiStore();
  const queryClient = useQueryClient();
  const [isEdit, setIsEdit] = useState(false);
  const { updateNote, getNotes } = useNotes();
  const { isLoading: isNotesLoading } = useMutation(getNotes);
  const { mutateAsync: updateNoteMutation } = useMutation(updateNote);
  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('makewithai');
  const chatroute = pathname.includes('chat');
  const isInSentenceRoute = pathname.includes('sentence');
  const isInDocument = pathname.includes('document');

  const navigate = useNavigate();
  const isInNotesRoute = pathname.includes('notes');
  // eslint-disable-next-line no-useless-escape
  const regex = /[^\*]+/g;
  const lastSavedTitleRef = useRef<string>('');
  const hasInitialized = useRef(false);

  const [NewTitle, setNewTitle] = useState(selectedNote?.title);
  const [, setNewContent] = useState(selectedNote?.content);
  const parts = selectedNote?.content?.match(regex);
  const [contentArray, setContentArray] = useState(parts);
  const [isProcessing, setIsProcessing] = useState(false);
  const [editedContentArray, setEditedContentArray] = useState();
  const [isSaving, setIsSaving] = useState(false);
  const [currentContent, setCurrentContent] = useState(
    selectedNote?.content || '',
  );

  useEffect(() => {
    const fetchNoteData = async () => {
      if (
        !hasInitialized.current &&
        noteid &&
        (!selectedNote || selectedNote?._id !== noteid)
      ) {
        try {
          hasInitialized.current = true;
          setIsSaving(true);
          const noteData = await getNotes({ _id: noteid });
          if (noteData?.data && noteData.data.length > 0) {
            setSelectedNote(noteData.data[0]);
          } else {
            navigate('/notes');
          }
        } catch (error) {
          navigate('/notes');
        } finally {
          setIsSaving(false);
        }
      }
    };

    fetchNoteData();
  }, [noteid, selectedNote, getNotes, setSelectedNote, navigate]);

  const textareaRef = useRef(null);

  const handleContentChange = (newContent: string) => {
    setCurrentContent(newContent);
  };

  /**
   * Creates new content in the note at a specified index.
   *
   * @param {number} idx - The index at which to insert new content.
   */
  const handleCreateNewContent = (idx) => {
    if (isProcessing === false) {
      if (!contentArray) {
        setContentArray(['Empty Content 1']);
      } else {
        const newContentArray = `Empty Content ${contentArray.length + 1}`;
        setContentArray((prevStrings) => {
          return [
            ...prevStrings.slice(0, idx + 1),
            newContentArray,
            ...prevStrings.slice(idx + 1),
          ];
        });
      }
    }
  };

  /**
   * Saves the current note with a new title and content.
   *
   * @param {string} newTitle - The new title for the note.
   * @param {string} currentContent - The current content of the note.
   */
  const handleSave = (newTitle: string, currentContent: string) => {
    // console.log('handleSave called with:', { newTitle, currentContent });
    // console.log('Current note state:', selectedNote);

    // Always save when content is different (including style changes)
    const contentChanged = currentContent !== selectedNote?.content;
    const titleChanged = newTitle !== selectedNote?.title;

    if (!contentChanged && !titleChanged) {
      // console.log('No changes detected, skipping save');
      return;
    }

    // console.log('Changes detected:', { contentChanged, titleChanged });
    setIsSaving(true);
    setIsProcessing(true);

    const payload = {
      _id: selectedNote?._id || noteid,
      title: newTitle,
      content: currentContent,
    };

    updateNoteMutation(payload, {
      onSuccess: () => {
        setSelectedNote({
          ...selectedNote,
          _id: noteid,
          title: newTitle,
          content: currentContent,
        });
        setNewTitle(payload.title);
        setNewContent(payload.content);
        setIsProcessing(false);

        window.dispatchEvent(new Event('refetchNotes'));
        queryClient.invalidateQueries('all_notes');
      },
      onError: (err) => {
        if (err.response.data.server_response.includes("Note doesn't exist.")) {
          navigate('/notes');
        }
      },
    });

    setIsEdit(false);
  };

  useEffect(() => {
    // eslint-disable-next-line prefer-template
    // if(editedContentArray !== selectedNote?.content)
  }, [editedContentArray]);

  // For Scroll?
  const ref = useRef(null);
  const { scrollY } = useElementScroll(ref);

  const handlePan = (e, pointInfo) => {
    if (
      Math.abs(ref.current.getBoundingClientRect().y - pointInfo.point.y) > 270
    ) {
      ref.current.scroll({ top: scrollY.get() + 9, left: 0 });
    } else if (
      Math.abs(ref.current.getBoundingClientRect().y - pointInfo.point.y) < 30
    ) {
      ref.current.scroll({ top: scrollY.get() - 9, left: 0 });
    }
  };

  // useEffect(() => {
  //   if (textareaRef) {
  //     if (textareaRef.current) {
  //       textareaRef.current.style.height = '0px';
  //       const { scrollHeight } = textareaRef.current;
  //       textareaRef.current.style.height = `${scrollHeight}px`;
  //       textareaRef.current.style.resize = 'none';
  //     }
  //   }
  // }, [NewTitle]);

  useEffect(() => {
    if (selectedNote) {
      setNewTitle(selectedNote.title);
      setCurrentContent(selectedNote.content || '');
      setContentArray(selectedNote.content?.match(regex));
      lastSavedTitleRef.current = selectedNote.title;
    }
  }, [selectedNote]);

  // console.log('selectedNote', selectedNote);

  return (
    <motion.div
      ref={ref}
      layoutScroll
      onPan={handlePan}
      className={cn(
        'w-full pr-4 py-4 h-[calc(100vh-16px)] flex flex-col overflow-y-scroll rounded-lg  scrollbar ',
        (makewithairoute || isInDocument) && 'pr-2 py-2 bg-background-main',
        chatroute && 'bg-background-main',
      )}
    >
      {selectedNote.content ? (
        isNotesLoading && !isSaving ? (
          <ActiveNoteCardSkeleton />
        ) : (
          <>
            {/* Close button */}
            <div className="flex flex-col items-end">
              <div
                className={cn(
                  'hover:cursor-pointer hover:bg-hover-main',
                  (makewithairoute ||
                    isInDocument ||
                    chatroute ||
                    isInSentenceRoute) &&
                    'hidden',
                )}
                onClick={() => close()}
              >
                <IoMdClose />
              </div>
            </div>
            {/* Note title and tags */}
            <div
              className={cn(
                'font-semibold text-[32px] flex items-center flex-col gap-4 pl-[10px] pr-[10px] ',
                makewithairoute && 'p-0',
              )}
              onMouseLeave={(e) => {
                if (isEdit) {
                  const title =
                    NewTitle.trim().length !== 0
                      ? NewTitle.trim()
                      : 'Untitled Note';
                  if (title !== lastSavedTitleRef.current) {
                    handleSave(title, currentContent || '');
                    lastSavedTitleRef.current = title;
                  }
                  setIsEdit(false);
                }
              }}
            >
              <textarea
                id="query-area-note-card"
                ref={textareaRef}
                className="break-words w-full max-w-[600px] h-[40px] cursor-text scrollbar outline-none resize-none bg-transparent placeholder:text-text-placeholder"
                placeholder="Untitled Note"
                value={NewTitle === 'Untitled Note' ? '' : NewTitle}
                onClick={() => setIsEdit(true)}
                onChange={(e) => {
                  setNewTitle(e.target.value);
                }}
                onBlur={(e) => {
                  const title =
                    e.target.value.trim().length !== 0
                      ? e.target.value.trim()
                      : 'Untitled Note';
                  if (title !== lastSavedTitleRef.current) {
                    handleSave(title, currentContent || '');
                    lastSavedTitleRef.current = title;
                  }
                  setIsEdit(false);
                }}
                maxLength={100}
              />

              {(isInNotesRoute || chatroute) && (
                <div
                  className={
                    chatroute
                      ? 'w-full flex items-left max-w-[600px]'
                      : 'w-[600px]'
                  }
                >
                  <ChatwithNotesModal notedIdProp={noteid} />
                </div>
              )}

              {/* Note tags */}
              {/* <ActiveNoteTags
              newTitle={NewTitle}
              currentContent={currentContent}
            /> */}
            </div>

            {/* Note content and image */}
            <div className="flex items-center justify-center mt-2 mb-2">
              {/* If Image Exists */}
              {selectedNote?.images && selectedNote?.images?.length !== 0 && (
                <div className="rounded-md w-full flex justify-center mt-4 mb-4">
                  <img
                    src={selectedNote?.images[0]}
                    alt="img"
                    className="rounded-md object-contain w-full max-w-[600px]"
                  />
                </div>
              )}

              {/* All text functionality for content is handled by BlockNoteContent */}
            </div>
            <div className="flex w-full justify-center">
              <div className="font-[500] w-full max-w-[700px]">
                {contentArray !== null && (
                  <BlockNoteContent
                    key={selectedNote?.content}
                    contentArray={contentArray}
                    selectedNoteContent={`${selectedNote?.content} ${makewithairoute || isInSentenceRoute ? content || '' : ''}`}
                    setEditedContentArray={setEditedContentArray}
                    editedContentArray={editedContentArray}
                    handleSave={handleSave}
                    pathname={pathname}
                    handleContentChange={handleContentChange}
                    selectedNoteTitle={NewTitle}
                  />
                )}
                {!contentArray && (
                  <div
                    className="w-full min-h-[50px]  rounded-md text-[14px] p-2 gap-2 border-2 flex items-center justify-center cursor-pointer"
                    onClick={() => handleCreateNewContent(1)}
                  >
                    <IoMdAdd />
                    <p> Create New Content</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )
      ) : (
        <div className="w-full flex h-full items-center justify-center">
          <span>Loading...</span>
        </div>
      )}
    </motion.div>
  );
};

export default ActiveNoteCard;
