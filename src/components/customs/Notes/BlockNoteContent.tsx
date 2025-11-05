/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react/no-danger */
import { useTheme } from '@/components/ui/theme-provider';
import { chatExtensionService } from '@/dataServices/salina/chatExtension';
import { cn } from '@/lib/utils';
import { useNotesStore } from '@/zustand/stores/notesStore';
// import { debounce } from 'lodash';
import VideoPlaylist from '@/assets/icons/VideoPlaylist';
import { toast } from '@/components/ui/use-toast';
import '@/styles/SkeletonLoader.css';
import { BlockNoteSchema, defaultBlockSpecs } from '@blocknote/core';
import '@blocknote/core/fonts/inter.css';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import {
  AddBlockButton,
  DragHandleButton,
  EmbedTab,
  FilePanel,
  FilePanelController,
  SideMenu,
  SideMenuController,
  useCreateBlockNote,
} from '@blocknote/react';
import '@blocknote/react/style.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import TooltipWrapper from '../Wrappers/TooltipWrapper';
import NoteExplain from './NoteExplain';

/**
 * BlockNoteContent component adds and updates new content for notes using the BlockNoteContent dependencies.
 * Functions such as italisize, add images, add tables, strikethrough is based on the BlockNoteContent dependency
 *
 * @param {Object} props - Component properties.
 * @param {boolean} [props.selectedNoteContent] -
 * @param {string} [props.handleSave] -
 * @param {boolean} [props.pathname] -
 * @param {boolean} [props.selectedNoteTitle] -
 */
const BlockNoteContent = ({
  // contentArray,
  // setEditedContentArray,
  selectedNoteContent,
  // selectedNote,
  // editedContentArray,
  handleSave,
  pathname,
  noteId,
  authToken,
  selectedNoteTitle,
  onContentChange,
}: any) => {
  const {
    isTagsModalOpen,
    setCurrentNote,
    isExplainPopoverOpen,
    setIsExplainPopoverOpen,
    explainSelectedText,
    setExplainSelectedText,
    setExplainResponse,
    setIsExplainLoading,
    setExplainError,
    isExplainLoading,
  } = useNotesStore();
  const [isUploading, setIsUploading] = useState(false);
  const [isEmbedding, setIsEmbedding] = useState(false);
  const [popoverPosition, setPopoverPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);

  // Disable the Audio block from the built-in schema
  const schema = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { audio, ...remainingBlockSpecs } = defaultBlockSpecs;
    return BlockNoteSchema.create({
      blockSpecs: {
        // remainingBlockSpecs contains all the other blocks
        ...remainingBlockSpecs,
      },
    });
  }, []);

  const editor = useCreateBlockNote({
    schema,
    // Upload functionality disabled - only Embed tab is available
    // uploadFile: async (file: File) => {
    //   setIsUploading(true);
    //   setIsEmbedding(true);

    //   try {
    //     const body = new FormData();
    //     body.append('file', file);
    //     body.append('note_id', noteId); // <- required by backend

    //     const res = await fetch(`${CONFIG.BEBOT_API_URL_V2}/note/upload`, {
    //       method: 'POST',
    //       // NOTE: don't set Content-Type when sending FormData
    //       headers: {
    //         Authorization: `Bearer ${authToken}`,
    //         Accept: 'application/json',
    //       },
    //       body,
    //     });

    //     // Handle non-2xx
    //     if (!res.ok) {
    //       const text = await res.text().catch(() => '');
    //       throw new Error(
    //         `Upload failed (${res.status}): ${text || res.statusText}`,
    //       );
    //     }

    //     const json = await res.json();

    //     // The response shape has changed - data is the direct URL string
    //     const link: string = json?.data;

    //     if (!link) {
    //       throw new Error('Upload succeeded but no URL returned in data');
    //     }

    //     // Return the direct link so BlockNote embeds it in the document
    //     return link;
    //   } finally {
    //     setIsUploading(false);
    //     // keep isEmbedding true until the user finishes drop/insert
    //   }
    // },
  });

  const serializeBlocks = (document: any) => {
    try {
      // Ensure all blocks have their background colors in props
      const blocksWithColors = document.map((block: any) => {
        if (block.type === 'table' || block.type === 'paragraph') {
          return {
            ...block,
            props: {
              ...block.props,
              backgroundColor: block.props?.backgroundColor || 'default',
            },
          };
        }
        return block;
      });

      return JSON.stringify(blocksWithColors);
    } catch (error) {
      return JSON.stringify(document);
    }
  };

  // Function to get current content from editor
  const getCurrentContent = () => {
    try {
      return serializeBlocks(editor.document);
    } catch (error) {
      return selectedNoteContent || '';
    }
  };

  // Notify parent component about content changes
  useEffect(() => {
    if (onContentChange) {
      onContentChange(getCurrentContent);
    }
  }, [onContentChange]);

  const [isFloaterInDOM, setisFloaterInDOM] = useState<boolean>(false);
  const lastSavedContentRef = useRef<string>('');
  const addButtonRef = useRef<HTMLDivElement | null>(null);
  const dragHandleButtonRef = useRef<HTMLDivElement | null>(null);
  const clickedAddButton = useRef(false);
  const clickedDragHandleButton = useRef(false);
  const debouncedSaveRef = useRef<any>(null);
  const { theme } = useTheme();

  /**
   * Generates a random ID for the chat room
   */
  const generateRandomId = () => {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  };

  /**
   * Check if a URL is a YouTube URL
   */
  const isYouTubeUrl = (url: string): boolean => {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.toLowerCase();
      return (
        hostname.includes('youtube.com') ||
        hostname.includes('youtu.be') ||
        hostname.includes('m.youtube.com')
      );
    } catch {
      return false;
    }
  };

  /**
   * Extract video ID from YouTube URL
   */
  const extractVideoId = (url: string): string | null => {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.toLowerCase();

      // Handle youtu.be short URLs
      if (hostname.includes('youtu.be')) {
        const match = urlObj.pathname.match(/\/([^/?]+)/);
        return match ? match[1] : null;
      }

      // Handle youtube.com URLs
      if (hostname.includes('youtube.com')) {
        // Check for v= parameter
        const vParam = urlObj.searchParams.get('v');
        if (vParam) return vParam;

        // Check for /shorts/ path
        const shortsMatch = urlObj.pathname.match(/\/shorts\/([^/?]+)/);
        if (shortsMatch) return shortsMatch[1];

        // Check for /embed/ path
        const embedMatch = urlObj.pathname.match(/\/embed\/([^/?]+)/);
        if (embedMatch) return embedMatch[1];
      }

      return null;
    } catch {
      return null;
    }
  };

  /**
   * Get YouTube player proxy URL (or embed URL if proxy not available)
   */
  const getYouTubePlayerProxyUrl = (videoId: string): string => {
    // we are in web app, so use standard YouTube embed URL
    // return `${CONFIG.BEBOT_API_URL_V2}/youtube/proxy/${videoId}`;
    return `https://www.youtube.com/embed/${videoId}`;
  };

  /**
   * Convert video URL to embed URL for various platforms
   */
  const getEmbedUrl = (url: string): string => {
    try {
      // Clean up URL first
      const cleanUrl = url.trim();

      // Handle URLs that might already be embed URLs
      if (
        cleanUrl.includes('/embed/') ||
        cleanUrl.includes('youtube.com/embed')
      ) {
        return cleanUrl;
      }

      const urlObj = new URL(cleanUrl);
      const hostname = urlObj.hostname.toLowerCase();
      const { pathname: urlPathname } = urlObj;

      // YouTube - use embed URL
      if (isYouTubeUrl(cleanUrl)) {
        const videoId = extractVideoId(cleanUrl);
        if (videoId) {
          const embedUrl = getYouTubePlayerProxyUrl(videoId);
          // Ensure we return a valid embed URL
          if (embedUrl && embedUrl.includes('/embed/')) {
            return embedUrl;
          }
        }
        // If extraction failed, return original URL
        return cleanUrl;
      }

      // Vimeo - supports various URL formats
      if (hostname.includes('vimeo.com')) {
        const vimeoMatch = urlPathname.match(/\/(\d+)/);
        if (vimeoMatch) {
          const [, id] = vimeoMatch;
          if (id) {
            return `https://player.vimeo.com/video/${id}`;
          }
        }
        return url;
      }

      // Dailymotion
      if (hostname.includes('dailymotion.com') || hostname.includes('dai.ly')) {
        let videoId: string | null = null;

        if (hostname.includes('dai.ly')) {
          const [first] = urlPathname.substring(1).split('?');
          videoId = first;
        } else {
          const match = urlPathname.match(/\/video\/([^/?]+)/);
          if (match) {
            const [, id] = match;
            if (id) {
              videoId = id;
            }
          }
        }

        if (videoId) {
          return `https://www.dailymotion.com/embed/video/${videoId}`;
        }
        return url;
      }

      // Twitch - return original URL to trigger fallback button
      if (hostname.includes('twitch.tv')) {
        return url;
      }

      // Loom
      if (hostname.includes('loom.com')) {
        const loomMatch = urlPathname.match(/\/share\/([^/?]+)/);
        if (loomMatch) {
          const [, id] = loomMatch;
          if (id) {
            return `https://www.loom.com/embed/${id}`;
          }
        }
        return url;
      }

      // Wistia
      if (hostname.includes('wistia.com') || hostname.includes('wistia.net')) {
        const wistiaMatch = urlPathname.match(/\/medias\/([^/?]+)/);
        if (wistiaMatch) {
          const [, id] = wistiaMatch;
          if (id) {
            return `https://fast.wistia.net/embed/iframe/${id}`;
          }
        }
        return url;
      }

      // Vidyard
      if (hostname.includes('vidyard.com')) {
        const vidyardMatch = urlPathname.match(/\/(watch|embed)\/([^/?]+)/);
        if (vidyardMatch) {
          const [, , id] = vidyardMatch;
          if (id) {
            return `https://play.vidyard.com/${id}.html`;
          }
        }
        return url;
      }

      // If the URL already appears to be an embed URL, return it as-is
      if (url.includes('/embed/') || url.includes('/iframe/')) {
        return url;
      }

      // For any other URL, try to use it directly
      return url;
    } catch (error) {
      return url;
    }
  };

  /**
   * Handles the Explain button functionality
   * Gets selected text and triggers explain feature with streaming
   */
  const handleExplain = async () => {
    try {
      const selection = editor.getSelection();

      if (!selection) {
        toast({
          title: 'No Selection',
          description: 'Please select some text to explain.',
          variant: 'destructive',
          duration: 3000,
        });
        return;
      }

      // Get selected text content
      const selectedBlocks = selection.blocks
        .map((blockId) => editor.getBlock(blockId))
        .filter(Boolean);

      if (selectedBlocks.length === 0) {
        toast({
          title: 'No Content Selected',
          description: 'Please select some text content to explain.',
          variant: 'destructive',
          duration: 3000,
        });
        return;
      }

      // Extract text from selected blocks
      let selectedText = '';
      selectedBlocks.forEach((block) => {
        if (block && block.content && Array.isArray(block.content)) {
          // Extract text from content
          const contentText = block.content
            .map((content: any) => content.text || '')
            .join('')
            .trim();
          if (contentText) {
            selectedText += `${contentText} `;
          }
        }
      });

      selectedText = selectedText.trim();

      if (!selectedText) {
        toast({
          title: 'No Text Found',
          description: 'Please select text content to explain.',
          variant: 'destructive',
          duration: 3000,
        });
        return;
      }

      // Calculate position for the popover - positioned below the toolbar
      const calculatePopoverPosition = () => {
        try {
          // Get the container element to calculate relative positions
          const container = document.querySelector(
            '.w-full.h-full.relative',
          ) as HTMLElement;
          const containerRect = container?.getBoundingClientRect();

          if (!containerRect) {
            return {
              top: 100,
              left: 100,
            };
          }

          // Find the formatting toolbar
          const toolbar = document.querySelector('.bn-toolbar') as HTMLElement;

          if (toolbar) {
            const toolbarRect = toolbar.getBoundingClientRect();
            return {
              top: toolbarRect.bottom - containerRect.top + 8, // 8px gap below the toolbar, relative to container
              left: toolbarRect.left - containerRect.left, // Align with toolbar left edge, relative to container
            };
          }

          // Fallback: Try to get the actual selection range for positioning if toolbar not found
          const domSelection = window.getSelection();
          if (domSelection && domSelection.rangeCount > 0) {
            const range = domSelection.getRangeAt(0);
            const rect = range.getBoundingClientRect();

            // If we have a valid selection rectangle, use it
            if (rect.width > 0 && rect.height > 0) {
              return {
                top: rect.top - containerRect.top - 80, // Position above the selected text
                left: rect.left - containerRect.left,
              };
            }
          }

          // Fallback to block-based positioning
          const lastBlockId = selection.blocks[selection.blocks.length - 1];
          const blockElement = document.querySelector(
            `[data-id="${lastBlockId}"]`,
          );

          if (blockElement) {
            const rect = blockElement.getBoundingClientRect();
            return {
              top: rect.top - containerRect.top - 80, // Position above the block
              left: rect.left - containerRect.left + 20, // Slight offset from the left edge, relative to container
            };
          }
        } catch (error) {
          // Error calculating popover position - silently handle
        }

        // Fallback to center if position calculation fails
        return {
          top: 100,
          left: 100,
        };
      };

      const position = calculatePopoverPosition();

      // Close the toolbar by clearing the selection
      // This will cause BlockNote to hide the formatting toolbar automatically
      try {
        // Clear the browser selection first
        const domSelection = window.getSelection();
        if (domSelection) {
          domSelection.removeAllRanges();
        }

        // Set editor focus to the end of the last selected block to clear selection
        const lastBlockId = selection.blocks[selection.blocks.length - 1];
        editor.setTextCursorPosition(lastBlockId, 'end');
      } catch (error) {
        // Error closing toolbar - silently handle
      }

      // Set the selected text, position, and show the popover
      setExplainSelectedText(selectedText);
      setPopoverPosition(position);
      setIsExplainPopoverOpen(true);

      // Clear any previous state
      setExplainResponse('');
      setExplainError('');
      setIsExplainLoading(true);

      // Call the new streaming API to get explanation
      try {
        const { explainWithStreaming } = chatExtensionService();

        // Generate random chat room ID
        const chatRoomId = generateRandomId();

        // Prepare the message for explanation
        const message = `Explain the following text: "${selectedText}"`;

        let accumulatedResponse = '';
        const fullResponse = await explainWithStreaming(
          {
            chat_room_id: chatRoomId,
            message,
            remaining_tokens: 100000,
          },
          authToken,
          (chunk: string) => {
            // Accumulate the response and update in batches
            accumulatedResponse += chunk;
            setExplainResponse(accumulatedResponse);
          },
        );

        // Set the final response (in case chunks weren't captured properly)
        // Use the fullResponse if available, otherwise use accumulated response
        const finalContent = fullResponse || accumulatedResponse;

        if (finalContent && finalContent.trim()) {
          setExplainResponse(finalContent);
        } else {
          throw new Error('No explanation received from the server');
        }
      } catch (apiError: any) {
        const errorMessage =
          apiError?.response?.data?.message ||
          apiError?.message ||
          'Failed to generate explanation. Please try again.';
        setExplainError(errorMessage);

        toast({
          title: 'Explanation Failed',
          description: errorMessage,
          variant: 'destructive',
          duration: 5000,
        });
      } finally {
        setIsExplainLoading(false);
      }
    } catch (error) {
      setIsExplainLoading(false);
      toast({
        title: 'Error',
        description: 'Failed to process explain request.',
        variant: 'destructive',
        duration: 3000,
      });
    }
  };

  /**
   * Handles closing the explain popover
   */
  const handleCloseExplain = () => {
    setIsExplainPopoverOpen(false);
    setExplainSelectedText('');
    setPopoverPosition(null);
    // Clear explanation state when closing
    setExplainResponse('');
    setExplainError('');
    setIsExplainLoading(false);
  };

  /**
   * Handles the Try Again functionality in the explain popover
   */
  const handleTryAgain = async () => {
    if (!explainSelectedText) {
      toast({
        title: 'Error',
        description: 'No text selected for explanation.',
        variant: 'destructive',
        duration: 3000,
      });
      return;
    }

    // Clear previous state and start loading
    setExplainResponse('');
    setExplainError('');
    setIsExplainLoading(true);

    try {
      const { explainWithStreaming } = chatExtensionService();

      // Generate new random chat room ID
      const chatRoomId = generateRandomId();

      // Prepare the message for explanation
      const message = `Explain the following text: "${explainSelectedText}"`;

      let accumulatedResponse = '';
      const fullResponse = await explainWithStreaming(
        {
          chat_room_id: chatRoomId,
          message,
          remaining_tokens: 100000,
        },
        authToken,
        (chunk: string) => {
          // Accumulate the response and update in batches
          accumulatedResponse += chunk;
          setExplainResponse(accumulatedResponse);
        },
      );

      // Set the final response (in case chunks weren't captured properly)
      // Use the fullResponse if available, otherwise use accumulated response
      const finalContent = fullResponse || accumulatedResponse;

      if (finalContent && finalContent.trim()) {
        setExplainResponse(finalContent);
        toast({
          title: 'Success',
          description: 'New explanation generated successfully.',
          variant: 'default',
          duration: 2000,
        });
      } else {
        throw new Error('No explanation received from the server');
      }
    } catch (apiError: any) {
      const errorMessage =
        apiError?.response?.data?.message ||
        apiError?.message ||
        'Failed to generate explanation. Please try again.';
      setExplainError(errorMessage);

      toast({
        title: 'Explanation Failed',
        description: errorMessage,
        variant: 'destructive',
        duration: 5000,
      });
    } finally {
      setIsExplainLoading(false);
    }
  };

  /**
   * Handles mouse down event on the add button.
   * Ensures the button and its parent elements are visible.
   */
  const handleAddButtonMouseDown = () => {
    if (addButtonRef.current) {
      addButtonRef.current.removeAttribute('aria-hidden');
      let parent = addButtonRef.current.parentElement;
      while (parent) {
        parent.removeAttribute('aria-hidden');
        parent = parent.parentElement;
      }
    }
    clickedAddButton.current = true;
  };

  /**
   * Handles mouse down event on the drag handle button.
   * Ensures the button and its parent elements are visible.
   */
  const handleDragHandleButtonMouseDown = () => {
    if (dragHandleButtonRef.current) {
      dragHandleButtonRef.current.removeAttribute('aria-hidden');
      let parent = dragHandleButtonRef.current.parentElement;
      while (parent) {
        parent.removeAttribute('aria-hidden');
        parent = parent.parentElement;
      }
    }
    clickedDragHandleButton.current = true;
  };

  /**
   * For initialization; on mount, convert the initial HTML to blocks and replace the default editor's content.
   */

  useEffect(() => {
    // Handle changes before they happen
    const unsubscribeBeforeChange = editor.onBeforeChange(
      (_editor, { getChanges }) => {
        const changes = getChanges();
        // Check if any change is inserting a block with props that suggest it's an image
        const hasImageChanges = changes.some(
          (change) =>
            change.type === 'insert' && (change as any).props?.type === 'image',
        );

        if (hasImageChanges) {
          setIsEmbedding(true);
        }
        return true;
      },
    );

    // Handle completed changes
    const unsubscribeChange = editor.onChange(() => {
      // If we're embedding and there's a mouseup event, consider the embedding complete
      const handleMouseUp = () => {
        if (isEmbedding) {
          setIsEmbedding(false);
          document.removeEventListener('mouseup', handleMouseUp);
        }
      };

      if (isEmbedding) {
        document.addEventListener('mouseup', handleMouseUp);
      }
    });

    return () => {
      unsubscribeBeforeChange?.();
      unsubscribeChange?.();
    };
  }, [editor, isEmbedding]);

  useEffect(() => {
    async function loadInitialContent() {
      try {
        // If it's the default content, start with an empty editor
        if (selectedNoteContent === 'Write Something Here ') {
          editor.replaceBlocks(editor.document, []);
          return;
        }

        // Try to parse the content as JSON first
        let blocks;
        try {
          blocks = JSON.parse(selectedNoteContent);
        } catch (e) {
          // If parsing fails, treat it as HTML content
          if (
            selectedNoteContent?.includes('</p>') ||
            selectedNoteContent?.includes('<br/>') ||
            selectedNoteContent?.includes('<br>')
          ) {
            // Create blocks from HTML content
            blocks = [
              {
                type: 'paragraph',
                content: selectedNoteContent
                  .split(/(?:<\/p>|<br\s*\/?>)/)
                  .map((p: string) => p.replace(/<[^>]+>/g, '').trim())
                  .filter(Boolean)
                  .map((text: string) => ({
                    type: 'text',
                    text,
                  })),
              },
            ];
          } else {
            // If not HTML, create a single paragraph block with the content
            blocks = [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: selectedNoteContent || '',
                  },
                ],
              },
            ];
          }
        }

        // Ensure all blocks have proper background colors
        const blocksWithColors = blocks.map((block: any) => {
          if (block.type === 'table' || block.type === 'paragraph') {
            return {
              ...block,
              props: {
                ...block.props,
                backgroundColor: block.props?.backgroundColor || 'default',
              },
            };
          }
          return block;
        });

        editor.replaceBlocks(editor.document, blocksWithColors);
      } catch (error) {
        // Error in loadInitialContent
      }
    }
    loadInitialContent().catch((error) => {
      // Error loading initial content
    });
  }, [editor, selectedNoteContent]);

  // Add an effect to handle background color changes
  useEffect(() => {
    const handleBackgroundColorChange = () => {
      const selection = editor.getSelection();
      if (!selection) return;

      // Get all selected blocks
      const blocks = selection.blocks
        .map((blockId) => editor.getBlock(blockId))
        .filter(Boolean);

      blocks.forEach((block) => {
        if (!block) return;

        // Get the block's current background color from the DOM
        const blockElement = document.querySelector(`[data-id="${block.id}"]`);
        if (!blockElement) return;

        const backgroundColor = blockElement.getAttribute(
          'data-background-color',
        );
        if (backgroundColor) {
          // Update both the block and its container with the background color
          editor.updateBlock(block.id, {
            props: {
              ...block.props,
              backgroundColor,
            },
          });

          // Update the DOM elements with the background color
          const outerBlock = blockElement.closest('.bn-block-outer');
          const innerBlock = blockElement.closest('.bn-block');
          const tableElement = blockElement.querySelector('table');

          if (outerBlock && innerBlock) {
            outerBlock.setAttribute('data-background-color', backgroundColor);
            innerBlock.setAttribute('data-background-color', backgroundColor);

            if (backgroundColor !== 'default') {
              (innerBlock as HTMLElement).style.backgroundColor =
                backgroundColor;

              if (tableElement) {
                tableElement.setAttribute(
                  'data-background-color',
                  backgroundColor,
                );
                (tableElement as HTMLElement).style.backgroundColor =
                  backgroundColor;
              }
            } else {
              (innerBlock as HTMLElement).style.removeProperty(
                'background-color',
              );
              if (tableElement) {
                (tableElement as HTMLElement).style.removeProperty(
                  'background-color',
                );
              }
            }
          }
        }
      });
    };

    // Subscribe to selection changes to handle background color updates
    const unsubscribe = editor.onSelectionChange(handleBackgroundColorChange);

    return () => {
      unsubscribe?.();
    };
  }, [editor]);

  // const onBlur = async () => {
  //   if (clickedAddButton.current || clickedDragHandleButton.current) {
  //     clickedAddButton.current = false;
  //     clickedDragHandleButton.current = false;
  //     return;
  //   }

  //   try {
  //     // Cancel any pending debounced saves
  //     debouncedSaveRef.current?.cancel();

  //     // Get the current blocks and serialize to JSON
  //     const json = JSON.stringify(editor.document);

  //     if (json !== lastSavedContentRef.current) {
  //       handleSave(selectedNoteTitle || '', json);
  //       lastSavedContentRef.current = json;
  //     }
  //   } catch (error) {
  //     console.error('Error in onBlur:', error);
  //   }
  // };

  // Create debounced save function with longer delay
  // useEffect(() => {
  //   debouncedSaveRef.current = debounce((title: string, content: string) => {
  //     if (content !== lastSavedContentRef.current) {
  //       handleSave(title, content);
  //       lastSavedContentRef.current = content;
  //     }
  //   }, 15000); // 15 second debounce

  //   return () => {
  //     // Cleanup: cancel any pending debounced saves
  //     debouncedSaveRef.current?.cancel();
  //   };
  // }, []); // Create once on mount

  // const onChange = async () => {
  //   try {
  //     // Get the current blocks and serialize to JSON
  //     const json = JSON.stringify(editor.document);
  //     setCurrentNote(json);
  //     handleContentChange(json);
  //     // Only schedule a save if we have a debounced save function
  //     if (debouncedSaveRef.current && json !== lastSavedContentRef.current) {
  //       debouncedSaveRef.current(selectedNoteTitle || '', json);
  //     }
  //   } catch (error) {
  //     console.error('Error in onChange:', error);
  //   }
  // };

  const modalFloaterChecker = () => {
    const modalFloaterClass = document.getElementsByClassName('modal_floater');

    const isMatching = /\/notes\/.+/.test(window.location.href);

    if (isMatching) {
      setTimeout(() => {
        modalFloaterChecker();
      }, 1500);
    }

    if (modalFloaterClass.length > 0) {
      setisFloaterInDOM(true);
    } else {
      setisFloaterInDOM(false);
    }
  };

  // const toggleOnBlur = debounce(onBlur, 500);

  useEffect(() => {
    modalFloaterChecker();
  }, []);

  // Close explain popover when noteId changes (user switches notes)
  useEffect(() => {
    if (isExplainPopoverOpen) {
      handleCloseExplain();
    }
  }, [noteId]);

  useEffect(() => {
    const container = document.querySelector('.bn-container') as HTMLElement;

    if (container) {
      const backgroundColor =
        // eslint-disable-next-line no-nested-ternary
        theme !== 'light' ? '#262626' : 'white';

      container.style.setProperty(
        '--bn-colors-editor-background',
        backgroundColor,
      );
    }
  }, [theme, pathname]);

  const handleMouseLeave = (e: React.MouseEvent) => {
    // Don't save if we're in the middle of embedding
    if (isEmbedding) {
      return;
    }

    // Check if we're actually leaving the editor area and not just moving between blocks
    const relatedTarget = e.relatedTarget as HTMLElement;
    if (!relatedTarget || !e.currentTarget.contains(relatedTarget)) {
      try {
        // Get the current blocks and serialize to JSON
        const json = JSON.stringify(editor.document);

        if (json !== lastSavedContentRef.current) {
          handleSave(selectedNoteTitle || '', json);
          lastSavedContentRef.current = json;
        }
      } catch (error) {
        // Error in handleMouseLeave
      }
    }
  };

  // Trigger download of file attachment when clicking on its block
  // useEffect(() => {
  //   const addDirectDownloadBehavior = () => {
  //     const fileElements = document.querySelectorAll('div[data-url]');

  //     fileElements.forEach((element) => {
  //       const dataUrl = element.getAttribute('data-url');

  //       if (dataUrl && !element.hasAttribute('data-direct-download')) {
  //         element.setAttribute('data-direct-download', 'true');

  //         element.addEventListener('click', async (e) => {
  //           // Check if the click is on a side menu element or button
  //           const target = e.target as HTMLElement;

  //           // Skip if clicking on side menu elements, buttons, or their children
  //           if (
  //             target.closest('.bn-side-menu') ||
  //             target.closest('[data-test="dragHandleMenu"]') ||
  //             target.closest('[data-test="addBlockButton"]') ||
  //             target.closest('button') ||
  //             target.closest('.bn-drag-handle') ||
  //             target.closest('.bn-add-block-button') ||
  //             target.classList.contains('bn-button') ||
  //             target.closest('.bn-button')
  //           ) {
  //             return;
  //           }

  //           // Prevent the default menu from appearing only for file content clicks
  //           e.preventDefault();
  //           e.stopPropagation();

  //           try {
  //             const response = await fetch(dataUrl, {
  //               headers: {
  //                 Authorization: `Bearer ${authToken}`,
  //               },
  //             });

  //             if (!response.ok) {
  //               throw new Error(`Failed to fetch file: ${response.statusText}`);
  //             }

  //             // Get the blob data
  //             const blob = await response.blob();

  //             // Extract filename from URL or use a default
  //             const urlParts = dataUrl.split('/');
  //             const filename = urlParts[urlParts.length - 1] || 'download';

  //             // Create object URL and trigger download
  //             const objectUrl = URL.createObjectURL(blob);
  //             const link = document.createElement('a');
  //             link.href = objectUrl;
  //             link.download = filename;
  //             link.style.display = 'none';

  //             document.body.appendChild(link);
  //             link.click();
  //             document.body.removeChild(link);

  //             // Clean up the object URL
  //             URL.revokeObjectURL(objectUrl);
  //             toast({
  //               title: toastLang.success,
  //               description:
  //                 'The file was successfully downloaded to your device.',
  //               variant: 'success',
  //               duration: 3000,
  //             });
  //           } catch (error) {
  //             // Fallback to opening in new tab if download fails
  //             // window.open(dataUrl, '_blank');
  //           }
  //         });
  //       }
  //     });
  //   };

  //   // Add behavior on mount and when content changes
  //   addDirectDownloadBehavior();

  //   // Use MutationObserver to detect when new file blocks are added
  //   const observer = new MutationObserver(() => {
  //     addDirectDownloadBehavior();
  //   });

  //   const editorContainer = document.querySelector('.bn-container');
  //   if (editorContainer) {
  //     observer.observe(editorContainer, {
  //       childList: true,
  //       subtree: true,
  //     });
  //   }

  //   return () => {
  //     observer.disconnect();
  //   };
  // }, [editor, authToken]);

  // Open file when clicking on bn-file-name-with-icon
  useEffect(() => {
    const addFileClickBehavior = () => {
      const fileElements = document.querySelectorAll('.bn-file-name-with-icon');

      fileElements.forEach((element) => {
        if (element.hasAttribute('data-file-click-handler')) {
          return; // Already has handler
        }

        element.setAttribute('data-file-click-handler', 'true');

        element.addEventListener('click', async (e) => {
          // Check if the click is on a side menu element or button
          const target = e.target as HTMLElement;

          // Skip if clicking on side menu elements, buttons, or their children
          if (
            target.closest('.bn-side-menu') ||
            target.closest('[data-test="dragHandleMenu"]') ||
            target.closest('[data-test="addBlockButton"]') ||
            target.closest('button') ||
            target.closest('.bn-drag-handle') ||
            target.closest('.bn-add-block-button') ||
            target.classList.contains('bn-button') ||
            target.closest('.bn-button')
          ) {
            return;
          }

          // Prevent the default menu from appearing
          e.preventDefault();
          e.stopPropagation();

          // Find the file URL - check the element itself or its parent
          let fileUrl =
            element.getAttribute('data-url') ||
            (element.closest('[data-url]') as HTMLElement)?.getAttribute(
              'data-url',
            );

          if (!fileUrl) {
            // Try to find URL in parent block
            const parentBlock = element.closest('[data-id]');
            if (parentBlock) {
              const blockData = parentBlock.getAttribute('data-url');
              if (blockData) {
                fileUrl = blockData;
              }
            }
          }

          if (fileUrl) {
            // Open file in new tab
            window.open(fileUrl, '_blank');
          }
        });
      });
    };

    // Add behavior on mount and when content changes
    addFileClickBehavior();

    // Use MutationObserver to detect when new file blocks are added
    const observer = new MutationObserver(() => {
      addFileClickBehavior();
    });

    const editorContainer = document.querySelector('.bn-container');
    if (editorContainer) {
      observer.observe(editorContainer, {
        childList: true,
        subtree: true,
      });
    }

    return () => {
      observer.disconnect();
    };
  }, [editor]);

  // Replace video blocks with iframe embeds or fallback button
  useEffect(() => {
    const container = document.querySelector('.bn-container') as HTMLElement;
    if (!container) return;

    const replaceVideoBlocks = () => {
      // Find all video blocks - try multiple selectors
      const videoBlocks = container.querySelectorAll(
        '.bn-block-content[data-content-type="video"], [data-content-type="video"], .bn-block[data-content-type="video"]',
      );

      videoBlocks.forEach((videoBlock) => {
        // Skip if already replaced with iframe or button
        if (
          videoBlock.querySelector('iframe') ||
          videoBlock.querySelector('.video-fallback-button')
        ) {
          return;
        }

        // Try multiple ways to find the video URL
        // BlockNote stores video URLs in various places - try all of them

        // 1. Try data-url attribute on the video block itself
        let videoUrl =
          (videoBlock as HTMLElement).getAttribute('data-url') ||
          videoBlock.querySelector('[data-url]')?.getAttribute('data-url');

        // 2. Try src attribute (sometimes used for media)
        if (!videoUrl) {
          videoUrl =
            videoBlock.querySelector('[src]')?.getAttribute('src') || '';
        }

        // 3. Try to get from anchor tag
        if (!videoUrl) {
          const linkElement = videoBlock.querySelector(
            'a[href]',
          ) as HTMLAnchorElement;
          if (linkElement) {
            videoUrl = linkElement.getAttribute('href') || linkElement.href;
          }
        }

        // 4. Try any href attribute
        if (!videoUrl) {
          const hrefElement = videoBlock.querySelector('[href]');
          if (hrefElement) {
            videoUrl = hrefElement.getAttribute('href') || '';
          }
        }

        // 5. Try to get from the block's data attributes or parent
        if (!videoUrl) {
          const parentBlock = videoBlock.closest('[data-id]');
          if (parentBlock) {
            videoUrl = parentBlock.getAttribute('data-url') || '';

            // Also try to find URL in parent's children
            if (!videoUrl) {
              const parentLink = parentBlock.querySelector(
                'a[href]',
              ) as HTMLAnchorElement;
              if (parentLink) {
                videoUrl = parentLink.getAttribute('href') || parentLink.href;
              }
            }
          }
        }

        // 6. Try to find URL in the block's content or text
        if (!videoUrl) {
          const textContent = videoBlock.textContent || '';
          // Try to extract URL from text content (YouTube URLs)
          const urlMatch = textContent.match(
            /(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+/,
          );
          if (urlMatch) {
            const [matchedUrl] = urlMatch;
            videoUrl = matchedUrl;
            // Make sure it starts with http:// or https://
            if (!videoUrl.startsWith('http')) {
              videoUrl = `https://${videoUrl}`;
            }
          }
        }

        // 7. Try to get from BlockNote's block structure via editor API
        // This is a fallback - try to find the block in the editor and get its URL
        if (!videoUrl) {
          try {
            const blockId =
              videoBlock.getAttribute('data-id') ||
              videoBlock.closest('[data-id]')?.getAttribute('data-id');
            if (blockId) {
              const block = editor.getBlock(blockId);
              if (
                block &&
                block.type === 'video' &&
                (block as any).props?.url
              ) {
                videoUrl = (block as any).props.url;
              }
            }
          } catch (e) {
            // Silently fail if we can't access editor API
          }
        }

        if (!videoUrl) return;

        // Clean up the URL (remove any trailing whitespace or invalid characters)
        videoUrl = videoUrl.trim();

        const embedUrl = getEmbedUrl(videoUrl);
        const isYouTube = isYouTubeUrl(videoUrl);

        // Find the video wrapper element - try multiple selectors
        let visualMediaWrapper = videoBlock.querySelector(
          '.bn-visual-media-wrapper',
        ) as HTMLElement;

        if (!visualMediaWrapper) {
          // Try alternative selectors
          visualMediaWrapper = videoBlock.querySelector(
            '.bn-file-block-content-wrapper, .bn-block-content-wrapper, [class*="visual"], [class*="media"]',
          ) as HTMLElement;
        }

        // If still not found, use the video block itself
        if (!visualMediaWrapper) {
          visualMediaWrapper = videoBlock as HTMLElement;
        }

        // Check if embed URL is a valid embed format
        const isEmbedUrl =
          embedUrl.includes('/embed/') ||
          embedUrl.includes('/iframe/') ||
          embedUrl.includes('player.') ||
          embedUrl.includes('embed?') ||
          embedUrl.includes('.html');

        const shouldShowFallback = isYouTube
          ? embedUrl === videoUrl && !embedUrl.includes('/embed/')
          : embedUrl === videoUrl && !isEmbedUrl;

        if (
          shouldShowFallback &&
          !(isYouTube && embedUrl.includes('/embed/'))
        ) {
          // Create fallback button container
          const fallbackContainer = document.createElement('div');
          fallbackContainer.className = 'video-fallback-container';
          fallbackContainer.style.cssText = `
            width: 100%;
            padding: 24px;
            background-color: #EAEAEA;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 7px;
            margin: 16px 0;
            box-sizing: border-box;
            line-height: 0;
            overflow: hidden;
          `;

          // Create button
          const button = document.createElement('button');
          button.className = 'video-fallback-button';
          button.style.cssText = `
            padding: 8px 12px;
            border-radius: 6px;
            display: flex;
            align-items: center;
            gap: 4px;
            border: none;
            cursor: pointer;
            background-color: #000000;
            color: white;
            transition: background-color 0.2s;
          `;
          button.addEventListener('mouseenter', () => {
            button.style.backgroundColor = '#333333';
          });
          button.addEventListener('mouseleave', () => {
            button.style.backgroundColor = '#000000';
          });

          // Create video playlist icon container
          const iconContainer = document.createElement('div');
          iconContainer.style.cssText =
            'display: flex; align-items: center; padding-right: 2px;';
          const iconRoot = createRoot(iconContainer);
          iconRoot.render(
            <VideoPlaylist width={18} height={18} stroke="white" />,
          );

          // Create text
          const text = document.createElement('span');
          text.textContent = 'Watch Video';
          text.style.cssText = `
            font-family: Inter, sans-serif;
            font-size: 14px;
            font-weight: 500;
            line-height: 22px;
          `;

          button.appendChild(iconContainer);
          button.appendChild(text);

          // Add click handler
          button.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (videoUrl) {
              window.open(videoUrl, '_blank', 'noopener,noreferrer');
            }
          });

          fallbackContainer.appendChild(button);

          // Replace the video element with fallback button
          visualMediaWrapper.innerHTML = '';
          visualMediaWrapper.appendChild(fallbackContainer);
          visualMediaWrapper.style.width = '100%';
          visualMediaWrapper.style.maxWidth = '100%';
          visualMediaWrapper.style.display = 'block';
          visualMediaWrapper.style.lineHeight = '0';
          visualMediaWrapper.style.overflow = 'hidden';

          // Also ensure parent containers are full width
          const fileBlockWrapper = videoBlock.querySelector(
            '.bn-file-block-content-wrapper',
          ) as HTMLElement;
          if (fileBlockWrapper) {
            fileBlockWrapper.style.width = '100%';
            fileBlockWrapper.style.maxWidth = '100%';
          }

          return;
        }

        // Create iframe element
        const iframe = document.createElement('iframe');
        iframe.src = embedUrl;
        iframe.width = '100%';
        // Make YouTube videos smaller with responsive sizing
        if (isYouTube) {
          iframe.style.maxWidth = '640px';
          iframe.style.aspectRatio = '16/9';
          iframe.style.width = '100%';
          iframe.style.height = 'auto';
          iframe.style.display = 'block';
          iframe.style.margin = '0';
          iframe.style.padding = '0';
          iframe.style.border = 'none';
          iframe.style.outline = 'none';
          iframe.height = '360'; // 16:9 aspect ratio for 640px width
        } else {
          iframe.height = '600';
          iframe.style.maxWidth = '100%';
          iframe.style.display = 'block';
          iframe.style.margin = '0';
          iframe.style.padding = '0';
          iframe.style.border = 'none';
          iframe.style.outline = 'none';
        }
        iframe.frameBorder = '0';
        iframe.allow =
          'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
        iframe.allowFullscreen = true;
        iframe.style.borderRadius = '8px';
        iframe.style.overflow = 'hidden';
        iframe.setAttribute('scrolling', 'no');

        // Helper function to create fallback button
        const createFallbackButton = () => {
          const fallbackContainer = document.createElement('div');
          fallbackContainer.className = 'video-fallback-container';
          fallbackContainer.style.cssText = `
            width: 100%;
            padding: 24px;
            background-color: #EAEAEA;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 7px;
            margin: 16px 0;
            box-sizing: border-box;
            line-height: 0;
            overflow: hidden;
          `;

          const button = document.createElement('button');
          button.className = 'video-fallback-button';
          button.style.cssText = `
            padding: 8px 12px;
            border-radius: 6px;
            display: flex;
            align-items: center;
            gap: 4px;
            border: none;
            cursor: pointer;
            background-color: #000000;
            color: white;
            transition: background-color 0.2s;
          `;
          button.addEventListener('mouseenter', () => {
            button.style.backgroundColor = '#333333';
          });
          button.addEventListener('mouseleave', () => {
            button.style.backgroundColor = '#000000';
          });

          // Create video playlist icon container
          const iconContainer = document.createElement('div');
          iconContainer.style.cssText =
            'display: flex; align-items: center; padding-right: 2px;';
          const iconRoot = createRoot(iconContainer);
          iconRoot.render(
            <VideoPlaylist width={16} height={16} stroke="white" />,
          );

          const text = document.createElement('span');
          text.textContent = 'Watch on YouTube';
          text.style.cssText = `
            font-family: Inter, sans-serif;
            font-size: 14px;
            font-weight: 500;
            line-height: 22px;
          `;

          button.appendChild(iconContainer);
          button.appendChild(text);
          button.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (videoUrl) {
              window.open(videoUrl, '_blank', 'noopener,noreferrer');
            }
          });

          fallbackContainer.appendChild(button);
          return fallbackContainer;
        };

        // Check if iframe loads successfully
        let hasLoaded = false;
        let fallbackShown = false;

        const showFallback = () => {
          if (!fallbackShown && iframe.parentElement === visualMediaWrapper) {
            fallbackShown = true;
            const fallbackContainer = createFallbackButton();
            visualMediaWrapper.innerHTML = '';
            visualMediaWrapper.appendChild(fallbackContainer);
            visualMediaWrapper.style.lineHeight = '0';
            visualMediaWrapper.style.overflow = 'hidden';
          }
        };

        // Set a timeout to check if iframe loaded
        const loadTimeout = setTimeout(() => {
          if (
            !hasLoaded &&
            iframe.parentElement === visualMediaWrapper &&
            !fallbackShown
          ) {
            showFallback();
          }
        }, 3000);

        // Clear timeout if iframe loads successfully
        iframe.onload = () => {
          hasLoaded = true;
          clearTimeout(loadTimeout);
        };

        iframe.onerror = () => {
          if (!fallbackShown) {
            showFallback();
          }
        };

        // Replace the video element with iframe
        visualMediaWrapper.innerHTML = '';

        // For YouTube videos, wrap in a centered container
        if (isYouTube) {
          const youtubeContainer = document.createElement('div');
          youtubeContainer.style.cssText = `
            width: 100%;
            display: flex;
            justify-content: center;
            align-items: flex-start;
            margin: 16px 0;
            padding: 0;
            line-height: 0;
          `;
          youtubeContainer.appendChild(iframe);
          visualMediaWrapper.appendChild(youtubeContainer);
        } else {
          visualMediaWrapper.appendChild(iframe);
        }

        visualMediaWrapper.style.width = '100%';
        visualMediaWrapper.style.maxWidth = '100%';
        visualMediaWrapper.style.display = 'block';
        visualMediaWrapper.style.lineHeight = '0';
        visualMediaWrapper.style.overflow = 'hidden';

        // Also ensure parent containers are full width
        const fileBlockWrapper = videoBlock.querySelector(
          '.bn-file-block-content-wrapper',
        ) as HTMLElement;
        if (fileBlockWrapper) {
          fileBlockWrapper.style.width = '100%';
          fileBlockWrapper.style.maxWidth = '100%';
        }
      });
    };

    // Initial replacement
    replaceVideoBlocks();

    // Watch for new video blocks being added
    const observer = new MutationObserver(() => {
      replaceVideoBlocks();
    });

    observer.observe(container, {
      childList: true,
      subtree: true,
    });

    // eslint-disable-next-line consistent-return
    return function cleanup() {
      observer.disconnect();
    };
  }, [editor]);

  // Add Explain button to the existing FormattingToolbar via DOM manipulation
  useEffect(() => {
    const addExplainButtonToToolbar = () => {
      // Find the formatting toolbar
      const toolbar = document.querySelector('.bn-toolbar');
      if (!toolbar) return;

      // Check if explain button already exists
      if (toolbar.querySelector('.explain-button')) return;

      // Create the explain button
      const explainButton = document.createElement('button');
      explainButton.className = 'explain-button';
      explainButton.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="margin-right: 4px;">
          <path d="M9 21c0 .5.4 1 1 1h4c.6 0 1-.5 1-1v-1H9v1zm3-19C8.1 2 5 5.1 5 9c0 2.4 1.2 4.5 3 5.7V17c0 .5.4 1 1 1h6c.6 0 1-.5 1-1v-2.3c1.8-1.2 3-3.3 3-5.7 0-3.9-3.1-7-7-7z"/>
        </svg>
        Explain
      `;
      explainButton.style.cssText = `
        background: var(--bn-colors-menu-background);
        color: var(--bn-colors-menu-text);
        border-radius: var(--bn-border-radius);
        padding: 4px 8px;
        margin-right: 2px;
        cursor: pointer;
        font-size: 12px;
        height: 28px;
        min-width: 28px;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: background-color 0.2s ease;
        margin-top: 1px;
        border: none;
      `;

      explainButton.addEventListener('click', handleExplain);

      // Add hover effects
      explainButton.addEventListener('mouseenter', () => {
        explainButton.style.backgroundColor =
          'var(--bn-colors-hovered-background)';
      });

      explainButton.addEventListener('mouseleave', () => {
        explainButton.style.backgroundColor =
          'var(--bn-colors-menu-background)';
      });

      // Insert at the beginning of the toolbar
      toolbar.insertBefore(explainButton, toolbar.firstChild);
    };

    // Add the button when toolbar appears
    const observer = new MutationObserver(() => {
      addExplainButtonToToolbar();
    });

    // Watch for toolbar changes
    const editorContainer = document.querySelector('.bn-container');
    if (editorContainer) {
      observer.observe(editorContainer, {
        childList: true,
        subtree: true,
      });
    }

    // Try to add immediately in case toolbar is already present
    addExplainButtonToToolbar();

    return () => {
      observer.disconnect();
      // Clean up explain buttons
      document
        .querySelectorAll('.explain-button')
        .forEach((btn) => btn.remove());
    };
  }, [handleExplain]);

  return (
    <div className="relative h-full w-full" onMouseLeave={handleMouseLeave}>
      {/* Positioned rendering of NoteExplain below selected text */}
      {isExplainPopoverOpen && popoverPosition && (
        <div
          className="absolute transition-all duration-300 ease-out animate-in fade-in-0 zoom-in-95"
          style={{
            top: popoverPosition.top,
            left: popoverPosition.left,
            zIndex: 1000,
          }}
        >
          <NoteExplain
            selectedText={explainSelectedText}
            onClose={handleCloseExplain}
            onTryAgain={handleTryAgain}
          />
        </div>
      )}

      {/* Fallback center positioning if position calculation fails */}
      {isExplainPopoverOpen && !popoverPosition && (
        <div
          className="absolute transition-all duration-300 ease-out animate-in fade-in-0 zoom-in-95"
          style={{
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 1000,
          }}
        >
          <NoteExplain
            selectedText={explainSelectedText}
            onClose={handleCloseExplain}
            onTryAgain={handleTryAgain}
          />
        </div>
      )}
      {/* {isUploading && (
        <div className="absolute top-0 left-0 right-0 z-50 bg-background-main bg-opacity-50 text-center py-2">
          Uploading image...
        </div>
      )} */}
      <BlockNoteView
        key={isFloaterInDOM ? 1 : 2}
        editable={!isFloaterInDOM}
        editor={editor}
        theme={theme === 'light' ? 'light' : 'dark'}
        // onBlur={toggleOnBlur}
        // onChange handler is temporarily disabled
        // onChange={onChange}
        className={cn(
          'h-full w-full selection:bg-[#B4D7FE]',
          isTagsModalOpen && 'hidden',
          theme !== 'light' && 'selection:text-[#333333]',
        )}
        sideMenu={false}
        filePanel={false}
      >
        <FilePanelController
          filePanel={(props) => {
            // Check if the block type is video, file, or image
            const isMediaBlock = ['video', 'file', 'image'].includes(
              props.block.type,
            );

            if (isMediaBlock) {
              // For video, file, and image blocks, only show Embed tab and hide Upload tab
              return (
                <FilePanel
                  {...props}
                  tabs={[
                    {
                      name: 'Embed',
                      tabPanel: <EmbedTab block={props.block} />,
                    },
                  ]}
                />
              );
            }

            // For other blocks, show the default file panel with all tabs
            return <FilePanel {...props} />;
          }}
        />
        <SideMenuController
          sideMenu={(props) => (
            <SideMenu {...props}>
              <TooltipWrapper side="left" content="Click to open menu">
                <div
                  ref={addButtonRef}
                  onMouseDown={handleAddButtonMouseDown}
                  className="flex items-center justify-center"
                  {...props}
                >
                  <AddBlockButton {...props} />
                </div>
              </TooltipWrapper>

              <TooltipWrapper side="left" content="Drag to move">
                <div
                  ref={dragHandleButtonRef}
                  onMouseDown={handleDragHandleButtonMouseDown}
                  className="flex items-center justify-center"
                  {...props}
                >
                  <DragHandleButton {...props} />
                </div>
              </TooltipWrapper>
            </SideMenu>
          )}
        />
      </BlockNoteView>
    </div>
  );
};

export default BlockNoteContent;
