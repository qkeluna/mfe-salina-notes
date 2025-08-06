/**
 * SingleNoteCard component displays a single note with options to edit, delete, or move it.
 * It handles navigation and state updates based on user interactions.
 *
 * @component
 * @param {Object} props - Component properties.
 * @param {any} props.item - The note item to be displayed.
 * @param {Function} props.toggle - Function to toggle the note's active state.
 * @param {Function} props.refetch - Function to refetch notes after an action.
 * @returns {JSX.Element} The rendered component.
 */
/* eslint-disable react/button-has-type */
/* eslint-disable react/self-closing-comp */
/* eslint-disable react/no-danger */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { DeleteOutlined } from '@/assets/icons';
import Move from '@/assets/icons/Move';
import PencilOutlined from '@/assets/icons/PencilOutlined';
import SalinaFavicon from '@/assets/icons/SalinaFavicon';
// import Tags from '@/assets/icons/Tags';
import Logo from '@/assets/New Salina Favicon.svg';
import { Button } from '@/components/ui';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { toast } from '@/components/ui/use-toast';
import { useFolderService } from '@/dataServices/bebot/folder';
import { useNotes } from '@/dataServices/salina/getNotes';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { MoreHorizontal } from 'lucide-react';
import { useState } from 'react';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import { useMutation } from 'react-query';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import MoveToFolderModal from '../MyFiles/MoveToFolderModal';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
/* eslint-disable jsx-a11y/click-events-have-key-events */
const SingleNoteCard = ({ item, toggle, refetch }: any) => {
  const { setIsNotesClicked, setActiveNoteId } = transcribeStore([
    'setIsNotesClicked',
    'setActiveNoteId',
  ]);
  const { getNotes } = useNotes();
  const { setSelectedNote, setSelectedNoteToMove, selectedNote } =
    useNotesStore();
  const { pathname } = useLocation();
  const makewithairoute =
    pathname.includes('makewithai') || pathname.includes('chat');
  const documentroute = pathname.includes('document');
  const isInSentenceRoute = pathname.includes('sentence');
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { folderIdPath, noteId } = useParams();
  const [isHover, setIsHover] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const { updateFolder } = useFolderService();
  const { mutateAsync: mutateFolder } = useMutation(updateFolder);

  /**
   * Handles the selection of a note and navigates to the note's detail page.
   */
  const handleSelected = async () => {
    const { data: noteData } = await getNotes({
      _id: item?._id,
      page: 1,
      limit: 1,
    });

    if (noteData?.[0]) {
      setSelectedNote(noteData?.[0]);
      if (folderIdPath) {
        navigate(`/notes/folders/${folderIdPath}/${item?._id}`);
      } else {
        navigate(`/notes/${item?._id}`);
      }
      toggle(true);
    }
  };

  // For delete
  const { deleteNote } = useNotes();
  const { mutateAsync: deleteNoteMutation } = useMutation(deleteNote);

  const [isDeletingNote, setisDeletingNote] = useState<boolean>(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);

  /**
   * Opens the delete confirmation dialog.
   */
  const openDeleteConfirmation = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDeleteDialogOpen(true);
  };

  /**
   * Handles the deletion of a note after confirmation.
   * @param {string} id - The ID of the note to be deleted.
   */
  const handleDeleteNote = (id: string) => {
    setisDeletingNote(true);
    deleteNoteMutation(id, {
      onSuccess: () => {
        refetch();
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Note deleted successfully',
        });
        setIsDeleteDialogOpen(false);
      },
      onError: (error) => {
        setisDeletingNote(false);
        // eslint-disable-next-line no-console
        console.error(error);
      },
    });
  };

  if (!item) {
    return null;
  }

  const title = item?.title?.split('***')[0] || 'Untitled Note'; // Handle empty or missing title

  return (
    <div
      className={`hover:cursor-pointer group/parent hover:shadow-lg hover:bg-hover-card duration-300  ${
        selectedNote?._id === item._id &&
        !makewithairoute &&
        !documentroute &&
        noteId
          ? 'bg-hover-card shadow-shadow-main/15'
          : 'bg-card-mainbackground-main'
      } rounded-lg`}
      key={item._id}
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
    >
      <div
        className="flex  justify-between rounded-t-md  border border-stroke-card/75 w-full h-[100px]  p-2 px-4 overflow-hidden gap-[10px]"
        onClick={() => {
          if (makewithairoute || documentroute || isInSentenceRoute) {
            setIsNotesClicked(true);
            setActiveNoteId(item?._id);
          } else {
            handleSelected();
          }
        }}
      >
        <div
          className={`${item?.images?.length !== 0 ? 'max-w-[300px] ' : 'w-full'}`}
        >
          <p
            className="font-semibold break-all line-clamp-1 text-start text-[16px] mb-1
             "
            title={title}
            dangerouslySetInnerHTML={{
              __html: title,
            }}
          />
          <span
            className="text-[12px] text-left overflow-y-hidden line-clamp-3 break-words"
            dangerouslySetInnerHTML={{
              __html: (() => {
                try {
                  // First try to parse as is
                  let blocks;
                  try {
                    blocks = JSON.parse(item.content);
                  } catch {
                    // If first parse fails, try parsing twice for double-escaped JSON
                    blocks = JSON.parse(JSON.parse(item.content));
                  }
                  return blocks
                    .map((block: any) => {
                      // Handle BlockNote format
                      if (
                        block.type === 'paragraph' &&
                        Array.isArray(block.content)
                      ) {
                        return block.content
                          .map((content: any) => content.text || '')
                          .join('');
                      }
                      // Handle table with rows property
                      if (block.type === 'table' && block.content) {
                        if (block.content.rows) {
                          return block.content.rows
                            .map((row: any) =>
                              row.cells
                                .map((cell: any) =>
                                  Array.isArray(cell.content)
                                    ? cell.content
                                        .map((c: any) => c.text || '')
                                        .join('')
                                    : cell.content || '',
                                )
                                .join(' | '),
                            )
                            .join(' • ');
                        }
                        // Fallback for old table format
                        return block.content
                          .map((row: any) =>
                            Array.isArray(row)
                              ? row
                                  .map((cell: any) =>
                                    Array.isArray(cell?.content)
                                      ? cell.content
                                          .map((c: any) => c.text || '')
                                          .join('')
                                      : cell?.content || '',
                                  )
                                  .join(' | ')
                              : '',
                          )
                          .filter(Boolean)
                          .join(' • ');
                      }
                      // Handle other block types
                      if (block.content) {
                        if (typeof block.content === 'string')
                          return block.content;
                        if (Array.isArray(block.content)) {
                          return block.content
                            .map((c: any) => c.text || '')
                            .join('');
                        }
                      }
                      return '';
                    })
                    .filter(Boolean)
                    .join(' ');
                } catch (error) {
                  return item.content
                    ?.split('***')
                    .join("</p><p style='padding-top: 15px'>");
                }
              })(),
            }}
          ></span>
        </div>

        {item?.images?.length !== 0 && (
          <div className="flex items-center justify-center rounded-md border border-stroke-card/75 min-w-[100px]">
            <img
              src={item?.images[0]}
              alt=""
              className="w-full h-20 rounded-md object-cover"
            />
          </div>
        )}
      </div>
      <div className="rounded-b-md flex items-center justify-between border-b border-x border-stroke-card/75 min-h-[33px] p-2 bg-note-card-bottom px-4">
        <div className="flex items-center gap-2">
          {item?.article_url === '' ? (
            <SalinaFavicon className="w-5 h-5 rounded-full text-[#C4C4C4] group-hover/parent:text-accent-main" />
          ) : (
            <img
              className="w-5 h-5 rounded-full"
              src={
                `https://www.google.com/s2/favicons?domain=${item?.website?.url}` ||
                Logo
              }
              alt="salina_logo"
            />
          )}

          <a
            className="text-sm font-normal"
            href={item?.article_url}
            target="_blank"
            rel="noreferrer"
          >
            {item?.website?.url}
          </a>
        </div>

        <div
          className="flex"
          onMouseEnter={() => setIsHover(true)}
          onMouseLeave={() => setIsHover(false)}
        >
          {/* Show date when NOT (hovering or dropdown open) */}
          {!((isHover && !noteId) || isDropdownOpen) && (
            <p className="text-xxs font-medium">
              {format(
                new Date(item?.date_created).setHours(
                  new Date(item?.date_created).getHours() + 8,
                ) || new Date(),
                'MMMM d yyyy',
              )}
            </p>
          )}

          {/* Show buttons when hovering or dropdown open */}
          {((isHover && !noteId) || isDropdownOpen) && (
            <div className="flex gap-3 items-center">
              {/* <TooltipWrapper side="bottom" content="Tags">
                <div
                  className="cursor-pointer hover:bg-hover-main p-[2px] rounded-md"
                  onClick={() => {
                    if (!isDeletingNote) {
                    if (makewithairoute || documentroute) {
                        setIsNotesClicked(true);
                        setActiveNoteId(item?._id);
                      } else {
                        handleSelected();
                      }
                    }
                  }}
                >
                  <Tags className="w-4 h-4 text-icon-main" />
                </div>
              </TooltipWrapper> */}

              {!folderIdPath && (
                <>
                  <TooltipWrapper side="bottom" content="Edit">
                    <div
                      className="cursor-pointer hover:bg-hover-main p-[2px] rounded-md"
                      onClick={() => {
                        if (!isDeletingNote) {
                          if (makewithairoute || documentroute) {
                            setIsNotesClicked(true);
                            setActiveNoteId(item?._id);
                          } else {
                            handleSelected();
                          }
                        }
                      }}
                    >
                      <PencilOutlined className="w-4 h-4 text-icon-main" />
                    </div>
                  </TooltipWrapper>

                  <TooltipWrapper side="bottom" content="Move to Folder">
                    <div
                      className="cursor-pointer hover:bg-hover-main p-[2px] rounded-md"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isDeletingNote) {
                          setSelectedNoteToMove(item?._id);
                          setModalConfig({
                            modalOpen: true,
                            modalChildren: (
                              <MoveToFolderModal
                                folderType="notes"
                                folderIdPath={folderIdPath}
                                refetch={refetch}
                              />
                            ),
                            modalClass: 'w-[40rem] pt-4 px-6 pb-8',
                          });
                        }
                      }}
                    >
                      <Move className="w-4 h-4 text-icon-main" />
                    </div>
                  </TooltipWrapper>

                  <TooltipWrapper side="bottom" content="Delete">
                    <Button
                      variant="ghost"
                      id="delete-button-singlenote"
                      disabled={isDeletingNote}
                      onClick={openDeleteConfirmation}
                      className="cursor-pointer hover:bg-hover-main rounded-md p-[2px] h-fit"
                    >
                      {isDeletingNote ? (
                        <motion.div
                          animate={{
                            rotate: -360,
                          }}
                          transition={{
                            duration: 1,
                            repeat: Infinity,
                          }}
                        >
                          <AiOutlineLoading3Quarters className="w-4 h-4 text-icon-main" />
                        </motion.div>
                      ) : (
                        <DeleteOutlined className="w-4 h-4 text-icon-main" />
                      )}
                    </Button>
                  </TooltipWrapper>
                </>
              )}

              {folderIdPath && (
                <>
                  <TooltipWrapper side="bottom" content="Edit">
                    <div
                      className="cursor-pointer hover:bg-hover-main p-[2px] rounded-md"
                      onClick={() => {
                        if (!isDeletingNote) {
                          if (makewithairoute || documentroute) {
                            setIsNotesClicked(true);
                            setActiveNoteId(item?._id);
                          } else {
                            handleSelected();
                          }
                        }
                      }}
                    >
                      <PencilOutlined className="w-4 h-4 text-icon-main" />
                    </div>
                  </TooltipWrapper>

                  <TooltipWrapper side="bottom" content="Move to Folder">
                    <div
                      className="cursor-pointer hover:bg-hover-main p-[2px] rounded-md"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isDeletingNote) {
                          setSelectedNoteToMove(item?._id);
                          setModalConfig({
                            modalOpen: true,
                            modalChildren: (
                              <MoveToFolderModal
                                folderType="notes"
                                folderIdPath={folderIdPath}
                                refetch={refetch}
                              />
                            ),
                            modalClass: 'w-[40rem] pt-4 px-6 pb-8',
                          });
                        }
                      }}
                    >
                      <Move className="w-4 h-4 text-icon-main" />
                    </div>
                  </TooltipWrapper>

                  <DropdownMenu onOpenChange={setIsDropdownOpen}>
                    <DropdownMenuTrigger>
                      <TooltipWrapper side="bottom" content="More options">
                        <div className="cursor-pointer hover:bg-hover-main p-[2px] rounded-md">
                          <MoreHorizontal className="w-4 h-4 text-icon-main" />
                        </div>
                      </TooltipWrapper>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      className={cn('w-auto')}
                      onCloseAutoFocus={(e) => e.preventDefault()}
                    >
                      <DropdownMenuItem
                        className="cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isDeletingNote) {
                            mutateFolder(
                              {
                                method: 'remove',
                                folder_id: folderIdPath!,
                                note_ids: [item._id],
                                folder_type: 'notes',
                              },
                              {
                                onSuccess: () => {
                                  toast({
                                    variant: 'success',
                                    title: toastLang.success,
                                    description:
                                      'Note removed from folder successfully',
                                  });
                                  if (refetch) {
                                    refetch();
                                  }
                                  navigate('/notes');
                                },
                                onError: () => {
                                  toast({
                                    variant: 'destructive',
                                    title: toastLang.error,
                                    description:
                                      'Failed to remove note from folder',
                                  });
                                },
                              },
                            );
                          }
                        }}
                      >
                        Remove from folder
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={openDeleteConfirmation}
                        disabled={isDeletingNote}
                        // className="text-red-600 focus:text-red-600"
                      >
                        {isDeletingNote ? (
                          <motion.div
                            animate={{
                              rotate: -360,
                            }}
                            transition={{
                              duration: 1,
                              repeat: Infinity,
                            }}
                            className="mr-2"
                          >
                            {/* <AiOutlineLoading3Quarters className="w-4 h-4" /> */}
                          </motion.div>
                        ) : null}
                        Delete Note
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-text-paragraph">
              {/* Delete Note ({title}) */}
              Delete Note
            </AlertDialogTitle>
            <AlertDialogDescription className="text-placeholder-main">
              Are you sure you want to delete this note? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isDeletingNote}
            >
              Cancel
            </Button>
            <Button
              loading={isDeletingNote}
              disabled={isDeletingNote}
              onClick={() => handleDeleteNote(item?._id)}
            >
              Confirm
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SingleNoteCard;
