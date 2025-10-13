import { create } from 'zustand';
/**
 * Type definition for the notes store.
 */
type SummaryStoreType = {
  notes: any[]; // Array to store notes
  setNotes: (value: any) => void; // Function to set notes
  notesMeta: any; // Metadata related to notes
  setNotesMeta: (value: any) => void; // Function to set notes metadata
  selectedNote: any; // Currently selected note
  setSelectedNote: (value: any) => void; // Function to set the selected note
  currentNote: string; // Current note content
  setCurrentNote: (value: string) => void; // Function to set the current note content
  toggleView: boolean; // Boolean to toggle view state
  setToggleView: (value: boolean) => void; // Function to set the toggle view state
  selectedNoteToMove: string; // Note selected for moving
  setSelectedNoteToMove: (value: string) => void; // Function to set the note to move
  currentPage: number; // Current page number
  setCurrentPage: (value: number) => void; // Function to set the current page number
  isTagsModalOpen: boolean; // Boolean to check if tags modal is open
  setIsTagsModalOpen: (value: boolean) => void; // Function to set the tags modal open state
  isLoading: boolean; // Boolean to indicate loading state
  setIsLoading: (value: boolean) => void; // Function to set the loading state
  isExplainPopoverOpen: boolean; // Boolean to check if explain popover is open
  setIsExplainPopoverOpen: (value: boolean) => void; // Function to set the explain popover open state
  explainSelectedText: string; // Text selected for explanation
  setExplainSelectedText: (value: string) => void; // Function to set the selected text for explanation
  explainResponse: string; // AI explanation response
  setExplainResponse: (value: string) => void; // Function to set the explanation response
  isExplainLoading: boolean; // Boolean to indicate if explanation is loading
  setIsExplainLoading: (value: boolean) => void; // Function to set explanation loading state
  explainError: string; // Error message for explanation
  setExplainError: (value: string) => void; // Function to set explanation error
};

/**
 * Zustand store for managing notes and related states.
 */

export const useNotesStore = create<SummaryStoreType>((set) => ({
  notes: [], // Initialize notes as an empty array
  setNotes: (value: any) => set({ notes: value }),
  notesMeta: '',
  setNotesMeta: (value: any) => set({ notesMeta: value }),
  selectedNote: {},
  setSelectedNote: (value: any) => set({ selectedNote: value }),
  currentNote: '',
  setCurrentNote: (value: string) => set({ currentNote: value }),
  toggleView: false,
  setToggleView: (value: boolean) => set({ toggleView: value }),
  selectedNoteToMove: '',
  setSelectedNoteToMove: (value: string) => set({ selectedNoteToMove: value }),
  currentPage: 1,
  setCurrentPage: (value: number) => set({ currentPage: value }),
  isTagsModalOpen: false,
  setIsTagsModalOpen: (value: boolean) => set({ isTagsModalOpen: value }),
  isLoading: true,
  setIsLoading: (value: boolean) => set({ isLoading: value }),
  isExplainPopoverOpen: false,
  setIsExplainPopoverOpen: (value: boolean) =>
    set({ isExplainPopoverOpen: value }),
  explainSelectedText: '',
  setExplainSelectedText: (value: string) =>
    set({ explainSelectedText: value }),
  explainResponse: '',
  setExplainResponse: (value: string) => set({ explainResponse: value }),
  isExplainLoading: false,
  setIsExplainLoading: (value: boolean) => set({ isExplainLoading: value }),
  explainError: '',
  setExplainError: (value: string) => set({ explainError: value }),
}));
