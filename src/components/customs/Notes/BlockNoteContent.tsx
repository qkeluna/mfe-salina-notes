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
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react/no-danger */
import { useTheme } from '@/components/ui/theme-provider';
import { cn } from '@/lib/utils';
import '@/styles/CustomBlockNoteStyle.css';
import { useNotesStore } from '@/zustand/stores/notesStore';
import '@blocknote/core/fonts/inter.css';
import {
  AddBlockButton,
  BlockNoteView,
  DragHandleButton,
  SideMenu,
  SideMenuController,
  useCreateBlockNote,
} from '@blocknote/react';
import '@blocknote/react/style.css';
import { debounce } from 'lodash';
import { useEffect, useRef, useState } from 'react';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

const BlockNoteContent = ({
  // contentArray,
  // setEditedContentArray,
  selectedNoteContent,
  // selectedNote,
  // editedContentArray,
  handleSave,
  pathname,
  handleContentChange,
  selectedNoteTitle,
}: any) => {
  const { isTagsModalOpen, setCurrentNote } = useNotesStore();
  const editor = useCreateBlockNote();

  const [isFloaterInDOM, setisFloaterInDOM] = useState<boolean>(false);
  const lastSavedContentRef = useRef<string>('');
  const addButtonRef = useRef<HTMLDivElement | null>(null);
  const dragHandleButtonRef = useRef<HTMLDivElement | null>(null);
  const clickedAddButton = useRef(false);
  const clickedDragHandleButton = useRef(false);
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
    async function loadInitialHTML() {
      try {
        const text =
          selectedNoteContent === 'Write Something Here '
            ? ''
            : selectedNoteContent;

        // Try to extract native format if it exists
        const match = text.match(/data-native-format="([^"]+)"/);
        if (match) {
          try {
            const nativeFormat = JSON.parse(decodeURIComponent(match[1]));
            // Ensure background colors are preserved in the native format
            const blocksWithColors = nativeFormat.map((block: any) => {
              if (block.type === 'table' || block.type === 'paragraph') {
                // First try to get color from the native format
                let bgColor = block.props?.backgroundColor;

                // If no color in native format, try to find it in the HTML
                if (!bgColor || bgColor === 'default') {
                  const tempDiv = document.createElement('div');
                  tempDiv.innerHTML = text;
                  const blockElement = tempDiv.querySelector(
                    `[data-id="${block.id}"]`,
                  );
                  if (blockElement) {
                    bgColor =
                      blockElement.getAttribute('data-background-color') ||
                      'default';
                  }
                }

                return {
                  ...block,
                  props: {
                    ...block.props,
                    backgroundColor: bgColor || 'default',
                  },
                };
              }
              return block;
            });
            editor.replaceBlocks(editor.document, blocksWithColors);
            return;
          } catch (e) {
            console.error('Error parsing native format:', e);
          }
        }

        // If no native format, parse from HTML
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = text;

        const blocks = await editor.tryParseHTMLToBlocks(text);

        // Look for background colors in the HTML
        const blocksWithColors = blocks.map((block: any) => {
          // Try to find the block in the HTML
          const blockElement = tempDiv.querySelector(`[data-id="${block.id}"]`);
          const tableElement = tempDiv.querySelector(
            `table[data-block-id="${block.id}"]`,
          );

          // Get background color from either block or table element
          const bgColor =
            blockElement?.getAttribute('data-background-color') ||
            tableElement?.getAttribute('data-background-color') ||
            'default';

          return {
            ...block,
            props: {
              ...block.props,
              backgroundColor: bgColor,
            },
          };
        });

        editor.replaceBlocks(editor.document, blocksWithColors);
      } catch (error) {
        console.error('Error in loadInitialHTML:', error);
      }
    }
    loadInitialHTML();
  }, [editor, selectedNoteContent]);

  const serializeBlocksToHTML = async (document: any) => {
    try {
      // First, ensure all blocks have their background colors in props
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

      // Get the basic HTML
      let html = await editor.blocksToHTMLLossy(blocksWithColors);

      // Process each block and apply background colors
      blocksWithColors.forEach((block: any) => {
        const blockColor = block.props?.backgroundColor;
        const blockId = block.id;
        const styleAttr =
          blockColor && blockColor !== 'default'
            ? ` style="background-color: ${blockColor}"`
            : '';

        if (block.type === 'table') {
          // For tables, wrap with the correct BlockNote structure
          const tableStart = `<table class="bn-inline-content">`;
          const wrappedTableStart = `<div class="bn-block-outer" data-node-type="blockOuter" data-id="${blockId}" data-background-color="${blockColor}"><div class="bn-block" data-node-type="blockContainer" data-id="${blockId}" data-background-color="${blockColor}"><table class="bn-inline-content"${styleAttr} data-background-color="${blockColor}" data-block-id="${blockId}">`;

          // Replace the table start tag
          html = html.replace(tableStart, wrappedTableStart);

          // Add closing divs after the table
          html = html.replace('</table>', '</table></div></div>');
        } else if (block.type === 'paragraph') {
          // For paragraphs, wrap with the correct BlockNote structure
          const content = block.content?.[0]?.text || '';
          const blockStart = `<p class="bn-inline-content">${content}</p>`;
          const wrappedBlock = `<div class="bn-block-outer" data-node-type="blockOuter" data-id="${blockId}" data-background-color="${blockColor}"><div class="bn-block" data-node-type="blockContainer" data-id="${blockId}" data-background-color="${blockColor}"${styleAttr}><p class="bn-inline-content">${content}</p></div></div>`;

          // Replace the paragraph with wrapped version
          html = html.replace(blockStart, wrappedBlock);
        }
      });

      // Store the native format as a data attribute
      const nativeFormat = JSON.stringify(blocksWithColors);
      const wrapper = `<div class="bn-document" data-native-format="${encodeURIComponent(nativeFormat)}">${html}</div>`;

      return wrapper;
    } catch (error) {
      console.error('Error in serializeBlocksToHTML:', error);
      return editor.blocksToHTMLLossy(document);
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
      unsubscribe();
    };
  }, [editor]);

  const onBlur = async () => {
    if (clickedAddButton.current || clickedDragHandleButton.current) {
      clickedAddButton.current = false;
      clickedDragHandleButton.current = false;
      return;
    }

    try {
      const html = await serializeBlocksToHTML(editor.document);
      if (html !== lastSavedContentRef.current) {
        await handleSave(selectedNoteTitle || '', html);
        lastSavedContentRef.current = html;
      }
    } catch (error) {
      console.error('Error in onBlur:', error);
    }
  };

  const onChange = async () => {
    try {
      const html = await serializeBlocksToHTML(editor.document);
      setCurrentNote(html);
      handleContentChange(html);
    } catch (error) {
      console.error('Error in onChange:', error);
    }
  };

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

  const toggleOnBlur = debounce(onBlur, 500);

  useEffect(() => {
    modalFloaterChecker();
  }, []);

  useEffect(() => {
    const container = document.querySelector('.bn-container') as HTMLElement;

    if (container) {
      const backgroundColor =
        // eslint-disable-next-line no-nested-ternary
        theme !== 'light'
          ? pathname.includes('chat') || pathname.includes('document')
            ? '#202020'
            : '#2B2A27'
          : 'white';

      container.style.setProperty(
        '--bn-colors-editor-background',
        backgroundColor,
      );
    }
  }, [theme, pathname]);

  return (
    <BlockNoteView
      key={isFloaterInDOM ? 1 : 2}
      editable={!isFloaterInDOM}
      editor={editor}
      theme={theme === 'light' ? 'light' : 'dark'}
      onBlur={toggleOnBlur}
      onChange={onChange}
      className={cn('w-full h-full', isTagsModalOpen && 'hidden')}
      sideMenu={false}
    >
      <SideMenuController
        sideMenu={(props) => (
          <SideMenu {...props}>
            <TooltipWrapper side="left" content="Click to open menu">
              <div
                ref={addButtonRef}
                onMouseDown={handleAddButtonMouseDown}
                className="flex justify-center items-center"
                {...props}
              >
                <AddBlockButton {...props} />
              </div>
            </TooltipWrapper>

            <TooltipWrapper side="left" content="Drag to move">
              <div
                ref={dragHandleButtonRef}
                onMouseDown={handleDragHandleButtonMouseDown}
                className="flex justify-center items-center"
                {...props}
              >
                <DragHandleButton {...props} />
              </div>
            </TooltipWrapper>
          </SideMenu>
        )}
      />
    </BlockNoteView>
  );
};

export default BlockNoteContent;
