/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react/no-danger */
import { useTheme } from '@/components/ui/theme-provider';
import { cn } from '@/lib/utils';
import { useNotesStore } from '@/zustand/stores/notesStore';
// import { debounce } from 'lodash';
import { toast } from '@/components/ui/use-toast';
import { CONFIG } from '@/config/config';
import { toastLang } from '@/lib/lang/toastLang';
import '@/styles/SkeletonLoader.css';
import '@blocknote/core/fonts/inter.css';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/mantine/style.css';
import {
  AddBlockButton,
  DragHandleButton,
  FilePanel,
  FilePanelController,
  SideMenu,
  SideMenuController,
  UploadTab,
  useCreateBlockNote,
} from '@blocknote/react';
import '@blocknote/react/style.css';
import { useEffect, useRef, useState } from 'react';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

/**
 * BlockNoteContent component adds and updates new content for notes using the BlockNoteContent dependencies.
 * Functions such as italisize, add images, add tables, strikethrough is based on the BlockNoteContent dependency
 *
 * @param {Object} props - Component properties.
 * @param {boolean} [props.selectedNoteContent] -
 * @param {string} [props.handleSave] -
 * @param {boolean} [props.pathname] -
 * @param {boolean} [props.handleContentChange] -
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
  handleContentChange,
  selectedNoteTitle,
}: any) => {
  const { isTagsModalOpen, setCurrentNote } = useNotesStore();
  const [isUploading, setIsUploading] = useState(false);
  const [isEmbedding, setIsEmbedding] = useState(false);

  const editor = useCreateBlockNote({
    uploadFile: async (file: File) => {
      setIsUploading(true);
      setIsEmbedding(true);

      try {
        const body = new FormData();
        body.append('file', file);
        body.append('note_id', noteId); // <- required by backend

        const res = await fetch(`${CONFIG.BEBOT_API_URL_V2}/note/upload`, {
          method: 'POST',
          // NOTE: don't set Content-Type when sending FormData
          headers: {
            Authorization: `Bearer ${authToken}`,
            Accept: 'application/json',
          },
          body,
        });

        // Handle non-2xx
        if (!res.ok) {
          const text = await res.text().catch(() => '');
          throw new Error(
            `Upload failed (${res.status}): ${text || res.statusText}`,
          );
        }

        const json = await res.json();

        // The response shape has changed - data is the direct URL string
        const link: string = json?.data;

        if (!link) {
          throw new Error('Upload succeeded but no URL returned in data');
        }

        // Return the direct link so BlockNote embeds it in the document
        return link;
      } catch (err) {
        console.error('Error uploading file:', err);
        throw err; // BlockNote will surface this
      } finally {
        setIsUploading(false);
        // keep isEmbedding true until the user finishes drop/insert
      }
    },
  });

  const [isFloaterInDOM, setisFloaterInDOM] = useState<boolean>(false);
  const lastSavedContentRef = useRef<string>('');
  const addButtonRef = useRef<HTMLDivElement | null>(null);
  const dragHandleButtonRef = useRef<HTMLDivElement | null>(null);
  const clickedAddButton = useRef(false);
  const clickedDragHandleButton = useRef(false);
  const debouncedSaveRef = useRef<any>(null);
  const { theme } = useTheme();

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
        console.error('Error in loadInitialContent:', error);
      }
    }
    loadInitialContent().catch((error) => {
      console.error('Error loading initial content:', error);
    });
  }, [editor, selectedNoteContent]);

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
      console.error('Error in serializeBlocks:', error);
      return JSON.stringify(document);
    }
  };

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

  useEffect(() => {
    const container = document.querySelector('.bn-container') as HTMLElement;

    if (container) {
      const backgroundColor =
        // eslint-disable-next-line no-nested-ternary
        theme !== 'light' ? '#202020' : 'white';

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
        console.error('Error in handleMouseLeave:', error);
      }
    }
  };

  // Trigger download of file attachment when clicking on its block
  useEffect(() => {
    const addDirectDownloadBehavior = () => {
      const fileElements = document.querySelectorAll('div[data-url]');

      fileElements.forEach((element) => {
        const dataUrl = element.getAttribute('data-url');

        if (dataUrl && !element.hasAttribute('data-direct-download')) {
          element.setAttribute('data-direct-download', 'true');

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

            // Prevent the default menu from appearing only for file content clicks
            e.preventDefault();
            e.stopPropagation();

            try {
              const response = await fetch(dataUrl, {
                headers: {
                  Authorization: `Bearer ${authToken}`,
                },
              });

              if (!response.ok) {
                throw new Error(`Failed to fetch file: ${response.statusText}`);
              }

              // Get the blob data
              const blob = await response.blob();

              // Extract filename from URL or use a default
              const urlParts = dataUrl.split('/');
              const filename = urlParts[urlParts.length - 1] || 'download';

              // Create object URL and trigger download
              const objectUrl = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = objectUrl;
              link.download = filename;
              link.style.display = 'none';

              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);

              // Clean up the object URL
              URL.revokeObjectURL(objectUrl);
              toast({
                title: toastLang.success,
                description:
                  'The file was successfully downloaded to your device.',
                variant: 'success',
                duration: 3000,
              });
            } catch (error) {
              // Fallback to opening in new tab if download fails
              window.open(dataUrl, '_blank');
            }
          });
        }
      });
    };

    // Add behavior on mount and when content changes
    addDirectDownloadBehavior();

    // Use MutationObserver to detect when new file blocks are added
    const observer = new MutationObserver(() => {
      addDirectDownloadBehavior();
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
  }, [editor, authToken]);

  return (
    <div className="relative h-full w-full" onMouseLeave={handleMouseLeave}>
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
        className={cn('h-full w-full', isTagsModalOpen && 'hidden')}
        sideMenu={false}
        filePanel={false}
      >
        <FilePanelController
          filePanel={(props) => {
            // Check if the block type is video, audio, or file
            const isMediaBlock = ['video', 'audio', 'file'].includes(
              props.block.type,
            );

            if (isMediaBlock) {
              // For video, audio, and file blocks, only show Upload tab and hide Embed tab
              return (
                <FilePanel
                  {...props}
                  tabs={[
                    {
                      name: 'Upload',
                      tabPanel: (
                        <UploadTab
                          block={props.block}
                          setLoading={() => {}} // Placeholder for loading state
                        />
                      ),
                    },
                  ]}
                />
              );
            }

            // For other blocks (like images), show the default file panel with all tabs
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
