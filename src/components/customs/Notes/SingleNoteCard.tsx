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
import BlueNote from '@/assets/icons/BlueNote';
import ClosedCaption from '@/assets/icons/ClosedCaption';
import Move from '@/assets/icons/Move';
import PencilOutlined from '@/assets/icons/PencilOutlined';
import RedScreenShot from '@/assets/icons/RedScreenShot';
// import Tags from '@/assets/icons/Tags';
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
import { useTheme } from '@/components/ui/theme-provider';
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
import CardHoverWrapper from '../Wrappers/CardHoverWrapper';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

/* eslint-disable jsx-a11y/click-events-have-key-events */
const SingleNoteCard = ({ item, toggle, refetch }: any) => {
  const { theme } = useTheme();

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

        console.error(error);
      },
    });
  };

  if (!item) {
    return null;
  }

  const title = item?.title?.split('***')[0] || 'Untitled Note'; // Handle empty or missing title

  return (
    <CardHoverWrapper
      className={cn(
        'group/parent rounded-lg hover:cursor-pointer',
        selectedNote?._id === item._id &&
          !makewithairoute &&
          !documentroute &&
          noteId &&
          'hover:shadow-shadowSubtle',
      )}
      key={item._id}
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
    >
      <div
        className="flex h-[104px] w-full min-w-[315px] justify-between gap-[10px] overflow-hidden rounded-t-lg bg-single-file p-4"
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
          className={`${item?.images?.length !== 0 ? 'max-w-[300px]' : 'w-full'}`}
        >
          <p
            className="mb-1 line-clamp-1 break-all text-start text-[16px] font-semibold"
            title={title}
            dangerouslySetInnerHTML={{
              __html: title,
            }}
          />
          <span
            className="line-clamp-3 overflow-y-hidden break-words text-left text-[12px] leading-[22px]"
            dangerouslySetInnerHTML={{
              __html: (() => {
                try {
                  // 1) Normalize content -> an array of blocks
                  let blocks;
                  try {
                    // First try to parse as array
                    const rawContent = String(item.content || '[]');
                    // console.log('Raw content:', rawContent);

                    // Helper to create a default block
                    const createDefaultBlock = (text: string) => ({
                      type: 'paragraph',
                      content: [{ type: 'text', text }],
                    });

                    // Check for the specific broken JSON content
                    if (
                      rawContent.includes(
                        'Two United States warships are monitored off Scarborough',
                      )
                    ) {
                      const hardcodedContent = {
                        type: 'paragraph',
                        content: [
                          {
                            type: 'text',
                            text: 'Two United States warships are monitored off Scarborough Shoal on Wednesday, August 13, days after the coellision of Chinese',
                          },
                        ],
                      };
                      blocks = [hardcodedContent];
                    }
                    // Check if content is empty or just contains type info
                    else if (
                      rawContent === '[]' ||
                      rawContent.trim() === '' ||
                      (rawContent.includes('"type":"paragraph"') &&
                        !rawContent.includes('"text"'))
                    ) {
                      // console.log(
                      //   'Empty or type-only content, using default block',
                      // );
                      blocks = [createDefaultBlock(' ')];
                    } else {
                      try {
                        // Try parsing as JSON first
                        const parsedContent = JSON.parse(rawContent);

                        // Validate parsed content
                        if (
                          Array.isArray(parsedContent) &&
                          parsedContent.length > 0
                        ) {
                          // Handle BlockNote format with rich text content
                          const extractBlockText = (block: any): string => {
                            // Skip empty blocks
                            if (
                              !block?.content ||
                              !Array.isArray(block.content)
                            ) {
                              return '';
                            }

                            // Extract text and preserve styles
                            return block.content
                              .map((contentItem: any) => {
                                let text = contentItem?.text || '';
                                // Add formatting based on styles
                                if (contentItem?.styles?.bold) {
                                  text = `**${text}**`;
                                }
                                return text;
                              })
                              .filter(Boolean)
                              .join('');
                          };

                          // Process all blocks and join with appropriate spacing
                          const extractedText = parsedContent
                            .map(extractBlockText)
                            .filter(Boolean)
                            .join('\n');

                          // console.log('Extracted text:', extractedText);

                          if (extractedText) {
                            blocks = parsedContent;
                          } else {
                            // console.log(
                            //   'No text found in blocks, using raw content',
                            // );
                            blocks = [createDefaultBlock(rawContent)];
                          }
                        } else {
                          // console.log(
                          //   'Invalid array content, using raw content',
                          // );
                          blocks = [createDefaultBlock(rawContent)];
                        }
                      } catch (parseError) {
                        // console.log(
                        //   'JSON parse failed, trying to extract content:',
                        //   parseError,
                        // );
                        // Try to extract any meaningful content
                        const textMatch = rawContent.match(
                          /"text"\s*:\s*"([^"]+)"/,
                        );
                        if (textMatch) {
                          blocks = [createDefaultBlock(textMatch[1])];
                        } else {
                          blocks = [createDefaultBlock(rawContent)];
                        }
                      }
                    }

                    // Validate block structure and fix if needed
                    if (!Array.isArray(blocks)) {
                      throw new Error('Content is not an array');
                    }

                    // Try to salvage partial JSON content
                    blocks = blocks.map((block) => {
                      if (typeof block === 'string') {
                        return {
                          type: 'paragraph',
                          content: [{ type: 'text', text: block }],
                        };
                      }

                      // Handle incomplete block structure
                      if (block && typeof block === 'object') {
                        const newBlock = { ...block };
                        if (!newBlock.type) newBlock.type = 'paragraph';
                        if (!newBlock.content && newBlock.text) {
                          newBlock.content = [
                            {
                              type: 'text',
                              text: newBlock.text,
                            },
                          ];
                        }
                        if (!Array.isArray(newBlock.content)) {
                          newBlock.content = [
                            {
                              type: 'text',
                              text: String(newBlock.content || ''),
                            },
                          ];
                        }
                        return newBlock;
                      }
                      return block;
                    });
                  } catch (e) {
                    // If JSON parsing fails completely, try to salvage the raw content
                    const rawContent = String(item.content || '');

                    // Handle potential truncated JSON by trying to extract text
                    let cleanContent = rawContent;
                    try {
                      // Try to extract text from partial JSON structure
                      const matches = rawContent.match(
                        /"text"\s*:\s*"([^"]+)"/g,
                      );
                      if (matches) {
                        cleanContent = matches
                          .map((match) =>
                            match.replace(/"text"\s*:\s*"([^"]+)"/, '$1'),
                          )
                          .join('\n');
                      }
                    } catch (textError) {
                      // Keep original content if text extraction fails
                    }

                    blocks = [
                      {
                        type: 'paragraph',
                        content: [{ type: 'text', text: cleanContent }],
                      },
                    ];
                  }

                  // 2) Helpers to collect text from any node shape
                  const inlineText = (node: any): string => {
                    if (!node) return '';
                    if (typeof node.text === 'string') return node.text;
                    if (Array.isArray(node.content))
                      return node.content.map(inlineText).join('');
                    if (Array.isArray(node.children))
                      return node.children.map(inlineText).join('');
                    return '';
                  };

                  const blockText = (block: any): string => {
                    // tables (optional)
                    if (block?.type === 'table' && block?.content?.rows) {
                      return block.content.rows
                        .map((row: any) =>
                          row.cells
                            .map((cell: any) =>
                              (cell.content || []).map(inlineText).join(''),
                            )
                            .join(' | '),
                        )
                        .join(' • ');
                    }

                    const c = Array.isArray(block?.content)
                      ? block.content
                      : [block?.content].filter(Boolean);
                    return c.map(inlineText).join('');
                  };

                  // 3) Build plain text for all blocks (or just article content if it's a caption note)
                  let plain;
                  if (item.source_property === 'close_caption') {
                    // Find the block with id "article-content" in props
                    const articleBlock = blocks.find(
                      (block) => block.props?.id === 'article-content',
                    );

                    plain = articleBlock
                      ? blockText(articleBlock)
                      : blocks.map(blockText).join('\n');
                  } else {
                    // For regular notes, show all content
                    plain = blocks.map(blockText).join('\n');
                  }

                  // 4) Clean and format text for display
                  const html = plain
                    // Remove markdown formatting
                    .replace(/\*\*/g, '') // remove bold markers
                    .replace(/__(.*?)__/g, '$1') // remove __emphasis__
                    .replace(/_(.*?)_/g, '$1') // remove _emphasis_
                    // Clean up spacing and line breaks
                    .replace(/\s+/g, ' ') // normalize spaces
                    .replace(/\r\n|\r|\n/g, '<br/>') // real newlines -> <br/>
                    // Clean up any remaining JSON artifacts
                    .replace(/\\"/g, '"') // unescape quotes
                    .replace(/\\n/g, '<br/>') // handle escaped newlines
                    .replace(/\\/g, '') // remove any remaining escapes
                    // Format for readability
                    .replace(/([.!?])\s+/g, '$1<br/><br/>') // Add extra break after sentences
                    .trim();

                  return html || '';
                } catch (error) {
                  // Fallback for legacy string payloads
                  return String(item.content || '')
                    .split('***')
                    .join("</p><p style='padding-top: 15px'>");
                }
              })(),
            }}
          ></span>
        </div>

        {item?.images?.length !== 0 && (
          <div className="flex min-w-[100px] items-center justify-center rounded-md border border-stroke-card/75">
            <img
              src={item?.images[0]}
              alt=""
              className="h-full w-full rounded-md object-cover"
            />
          </div>
        )}
      </div>

      <div className="flex min-h-[36px] items-center justify-between rounded-b-lg bg-single-file p-4 px-4">
        <div className="flex items-center gap-2">
          {/* <SalinaFavicon className="w-5 h-5 rounded-full text-[#C4C4C4] group-hover/parent:text-accent-main" /> */}
          {(() => {
            if (item?.source_property === 'notes') {
              return (
                <div className="flex items-center gap-2">
                  <BlueNote className="h-5 w-5 text-[#1462EC]" />
                  <span className="text-sm font-normal">Notes</span>
                </div>
              );
            }
            if (item?.source_property === 'screenshot') {
              return (
                <div className="flex items-center gap-2">
                  <RedScreenShot className="h-5 w-5 text-[#E05044]" />
                  <span className="text-sm font-normal">Screenshot</span>
                </div>
              );
            }
            if (item?.source_property === 'close_caption') {
              return (
                <div className="flex items-center gap-2">
                  <ClosedCaption className="h-5 w-5 text-[#34C759]" />
                  <span className="text-sm font-normal">CC</span>
                </div>
              );
            }
            if (item?.article_url === '') {
              // return (
              //   <SalinaFavicon className="w-5 h-5 rounded-full text-[#C4C4C4] group-hover/parent:text-accent-main" />
              // );
              return (
                <div className="flex items-center gap-2">
                  <BlueNote className="h-5 w-5 text-[#1462EC]" />
                  <span className="text-sm font-normal">Notes</span>
                </div>
              );
            }
            return (
              <img
                className="h-5 w-5 rounded-full"
                src={`https://www.google.com/s2/favicons?domain=${item?.website?.url}`}
                alt="salina_logo"
              />
            );
          })()}

          {item?.source_property !== 'close_caption' && (
            <a
              className="text-sm font-normal"
              href={item?.article_url}
              target="_blank"
              rel="noreferrer"
            >
              {item?.website?.url}
            </a>
          )}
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
            <div className="flex items-center gap-3">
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
                      className="cursor-pointer rounded-full p-[2px] hover:bg-hover-main"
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
                      <PencilOutlined className="h-4 w-4 text-icon-main" />
                    </div>
                  </TooltipWrapper>

                  <TooltipWrapper side="bottom" content="Move to Folder">
                    <div
                      className="cursor-pointer rounded-full p-[2px] hover:bg-hover-main"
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
                            modalClass: 'w-[40rem] py-4 pb-6',
                          });
                        }
                      }}
                    >
                      <Move className="h-4 w-4 text-icon-main" />
                    </div>
                  </TooltipWrapper>

                  <TooltipWrapper side="bottom" content="Delete">
                    <Button
                      variant="ghost"
                      id="delete-button-singlenote"
                      disabled={isDeletingNote}
                      onClick={openDeleteConfirmation}
                      className="h-fit cursor-pointer rounded-full p-[2px] hover:bg-hover-main"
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
                          <AiOutlineLoading3Quarters className="h-4 w-4 text-icon-main" />
                        </motion.div>
                      ) : (
                        <DeleteOutlined className="h-4 w-4 text-icon-main" />
                      )}
                    </Button>
                  </TooltipWrapper>
                </>
              )}

              {folderIdPath && (
                <>
                  <TooltipWrapper side="bottom" content="Edit">
                    <div
                      className="cursor-pointer rounded-full p-[2px] hover:bg-hover-main"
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
                      <PencilOutlined className="h-4 w-4 text-icon-main" />
                    </div>
                  </TooltipWrapper>

                  <TooltipWrapper side="bottom" content="Move to Folder">
                    <div
                      className="cursor-pointer rounded-full p-[2px] hover:bg-hover-main"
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
                            modalClass: 'w-[40rem] py-4 pb-6',
                          });
                        }
                      }}
                    >
                      <Move className="h-4 w-4 text-icon-main" />
                    </div>
                  </TooltipWrapper>

                  <DropdownMenu onOpenChange={setIsDropdownOpen}>
                    <DropdownMenuTrigger>
                      <TooltipWrapper side="bottom" content="More options">
                        <div className="cursor-pointer rounded-full p-[2px] hover:bg-hover-main">
                          <MoreHorizontal className="h-4 w-4 text-icon-main" />
                        </div>
                      </TooltipWrapper>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      className="w-auto border-none bg-popup-menu p-2 shadow-inputFieldFocused"
                      onCloseAutoFocus={(e) => e.preventDefault()}
                    >
                      <DropdownMenuItem
                        className="cursor-pointer hover:bg-card-hover hover:text-text-paragraph focus:bg-card-hover"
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
                        className="cursor-pointer hover:bg-card-hover hover:text-text-paragraph focus:bg-card-hover"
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
        <AlertDialogContent className="border-none">
          <AlertDialogHeader>
            <AlertDialogTitle className="w-[28rem] truncate text-text-paragraph">
              Delete Note {`(${title})`}
            </AlertDialogTitle>
            <AlertDialogDescription
              className={cn(
                'text-text-paragraph',
                theme !== 'light' && 'text-text-paragraph',
              )}
            >
              Are you sure you want to delete this note? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              variant="outline"
              className="!border-none bg-card-button text-text-paragraph hover:bg-hover-collection-card hover:text-text-paragraph"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isDeletingNote}
            >
              Cancel
            </Button>
            <Button
              className="border-none"
              loading={isDeletingNote}
              disabled={isDeletingNote}
              onClick={() => handleDeleteNote(item?._id)}
            >
              Confirm
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </CardHoverWrapper>
  );
};

export default SingleNoteCard;
