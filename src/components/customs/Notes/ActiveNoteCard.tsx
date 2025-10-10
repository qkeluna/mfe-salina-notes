/* eslint-disable import/no-cycle */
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
import { Folder2 } from '@/assets/icons';
import { Button } from '@/components/ui';
import { AutoResizeTextarea } from '@/components/ui/auto-resize-textarea';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTheme } from '@/components/ui/theme-provider';
import { useNotes } from '@/dataServices/salina/getNotes';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IoMdAdd, IoMdClose } from 'react-icons/io';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import AddMyFilesModal from '../MyFiles/AddMyFilesModal';
import SingleAttachmentCard from '../MyFiles/SingleAttachmentCard';
import ActiveNoteCardSkeleton from '../Skeletons/ActiveNoteCardSkeleton';
import BlockNoteContent from './BlockNoteContent';
import ChatwithNotesModal from './ChatwithNotesModal';

const ActiveNoteCard = ({ noteid, close }: any) => {
  const { selectedNote, setSelectedNote } = useNotesStore();
  const { salinaToken } = useAuthStore();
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
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { addMyFilesModalOpen, setAddMyFilesModalOpen } = useMyFilesStore();

  const { theme } = useTheme();

  useEffect(() => {
    const handleDropdownClick = () => {
      setIsDropdownOpen(true);
    };

    document.addEventListener(
      'trigger-add-files-dropdown',
      handleDropdownClick,
    );

    return () => {
      document.removeEventListener(
        'trigger-add-files-dropdown',
        handleDropdownClick,
      );
    };
  }, []);

  useEffect(() => {
    const fetchNoteData = async () => {
      if (noteid && (!selectedNote || selectedNote?._id !== noteid)) {
        try {
          setIsSaving(true);
          // Reset states when fetching new note
          setNewTitle('');
          setCurrentContent('');
          setContentArray(null);
          setEditedContentArray(undefined);

          const noteData = await getNotes({ _id: noteid });
          if (noteData?.data && noteData.data.length > 0) {
            setSelectedNote(noteData.data[0]);
          } else {
            navigate('/notes');
          }
        } catch (error) {
          console.error('Error fetching note:', error);
          navigate('/notes');
        } finally {
          setIsSaving(false);
        }
      }
    };

    fetchNoteData();
    // Reset initialization flag when noteid changes
    hasInitialized.current = false;
  }, [noteid]);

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

  // replace your selectedNote effect with this:
  useEffect(() => {
    if (!selectedNote) return;
    // Only resync when the active note changes and we're NOT editing
    if (!isEdit) {
      setNewTitle(selectedNote.title ?? '');
      setCurrentContent(selectedNote.content ?? '');
      setContentArray(selectedNote.content?.match(regex) ?? []);
      lastSavedTitleRef.current = selectedNote.title || 'Untitled Note';
      setIsProcessing(false);
      setEditedContentArray(undefined);
    }
  }, [selectedNote?._id]); // << key off the id; don't depend on the whole object

  return (
    <AnimatePresence mode="popLayout">
      <motion.div
        ref={ref}
        layoutScroll
        initial={{ opacity: 0, x: '100%' }}
        animate={{ opacity: 1, x: '0%' }}
        exit={{ opacity: 0, x: '100%' }}
        transition={{
          duration: 0.45,
          type: 'spring',
          ease: 'easeOut',
          delay: 0,
        }}
        className={cn(
          'scrollbar flex h-[calc(100vh-16px)] w-full flex-col overflow-y-scroll rounded-lg px-4 py-4',
          (makewithairoute || isInDocument) && 'bg-background-main py-2 pr-2',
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
                  'flex flex-col items-center gap-4 pl-[10px] pr-[10px] text-[32px] font-semibold',
                  makewithairoute && 'p-0',
                )}
                onMouseLeave={() => {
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
                <AutoResizeTextarea
                  id="query-area-note-card"
                  value={NewTitle === 'Untitled Note' ? '' : NewTitle}
                  // ref={textareaRef}
                  className="scrollbar h-full w-full max-w-[600px] cursor-text resize-none break-words bg-transparent text-[24px] outline-none placeholder:text-text-placeholder"
                  placeholder="Untitled Note"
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
                  // maxLength={100}
                />

                {(isInNotesRoute || chatroute) && (
                  <div
                    className={
                      chatroute
                        ? 'items-left flex w-full max-w-[600px]'
                        : 'w-[600px]'
                    }
                  >
                    <div className="flex flex-row items-center gap-2">
                      <ChatwithNotesModal notedIdProp={noteid} />
                      <DropdownMenu
                        open={isDropdownOpen}
                        onOpenChange={setIsDropdownOpen}
                      >
                        <DropdownMenuTrigger asChild>
                          <Button
                            id="add-files-button-projects"
                            variant="secondary"
                            className={cn(
                              `mt-[5px] rounded-lg bg-button-new-chat py-1.5 text-sm font-medium text-white hover:text-white focus:outline-none focus:ring-0 focus-visible:ring-transparent`,
                              theme === 'dark'
                                ? 'hover:bg-primary-500/80'
                                : 'hover:bg-[#01010B]/75',
                            )}

                            // icon={
                            //   <PlusIcon
                            //     width={16}
                            //     height={16}
                            //     className="text-white"
                            //   />
                            // }
                          >
                            Add Reference
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="border-none bg-popup-menu p-2 shadow-inputFieldFocused"
                        >
                          <DropdownMenuGroup>
                            <DropdownMenuItem
                              data-testid="my-files-button-projects"
                              id="my-files-button-projects"
                              onClick={() => {
                                setAddMyFilesModalOpen(true);
                              }}
                              className="cursor-pointer gap-2"
                            >
                              <Folder2 className="size-5" />
                              {/* {homeLang.searchBar.myFilesLabel} */}
                              <span>My Files</span>
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                )}

                {/* Note tags */}
                {/* <ActiveNoteTags
              newTitle={NewTitle}
              currentContent={currentContent}
            /> */}
              </div>

              {/* Note content and image */}
              <div className="mb-2 mt-2 flex items-center justify-center">
                {/* Handle media display logic */}
                {(() => {
                  // Check if it's a YouTube note
                  const isYoutubeVideo =
                    selectedNote?.video?.platform === 'youtube' ||
                    selectedNote?.article_url?.includes('youtube.com/watch?v=');

                  if (isYoutubeVideo) {
                    // Show only YouTube video
                    const videoId =
                      selectedNote.video?.videoId ||
                      selectedNote.article_url?.split('v=')[1]?.split('&')[0];

                    return (
                      <div className="mb-4 mt-4 flex w-full justify-center rounded-md">
                        <iframe
                          width="600"
                          height="338"
                          src={`https://www.youtube.com/embed/${videoId}`}
                          title="YouTube video"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full max-w-[600px] rounded-md"
                        />
                      </div>
                    );
                  }
                  if (selectedNote?.images?.length > 0) {
                    // Show image only if not a YouTube note
                    return (
                      <div className="mb-4 mt-4 flex w-full justify-center rounded-md">
                        <img
                          src={selectedNote.images[0]}
                          alt="img"
                          className="w-full max-w-[600px] rounded-md object-contain"
                        />
                      </div>
                    );
                  }

                  return null; // Return nothing if no media to display
                })()}

                {/* All text functionality for content is handled by BlockNoteContent */}
              </div>
              <div className="mb-5 mt-5 flex w-full justify-center">
                <div className="w-full max-w-[700px] font-[500]">
                  {contentArray !== null && (
                    <BlockNoteContent
                      key={selectedNote?.content}
                      contentArray={contentArray}
                      selectedNoteContent={`${selectedNote?.content} ${makewithairoute || isInSentenceRoute ? content || '' : ''}`}
                      setEditedContentArray={setEditedContentArray}
                      editedContentArray={editedContentArray}
                      handleSave={handleSave}
                      pathname={pathname}
                      noteId={noteid}
                      authToken={salinaToken.access_token}
                      handleContentChange={handleContentChange}
                      selectedNoteTitle={NewTitle}
                    />
                  )}
                  {!contentArray && (
                    <div
                      className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border-2 p-2 text-[14px]"
                      onClick={() => handleCreateNewContent(1)}
                    >
                      <IoMdAdd />
                      <p> Create New Content</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex w-full justify-center">
                <div className="w-full max-w-[700px] pl-[54px]">
                  <SingleAttachmentCard
                    fileObjects={selectedNote.file_objects}
                  />
                </div>
              </div>
            </>
          )
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span>Loading...</span>
          </div>
        )}
      </motion.div>
      <Dialog
        open={addMyFilesModalOpen}
        onOpenChange={(open) => {
          setAddMyFilesModalOpen(open);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-6xl border-stroke-card px-0 pb-0">
          <AddMyFilesModal />
        </DialogContent>
      </Dialog>
    </AnimatePresence>
  );
};

export default ActiveNoteCard;
