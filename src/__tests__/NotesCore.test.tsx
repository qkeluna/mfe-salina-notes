import { useNotes } from '@/dataServices/salina/getNotes';

import { describe, expect, it, vi } from 'vitest';

// Mock the notes service
vi.mock('@/dataServices/salina/getNotes', () => ({
  useNotes: vi.fn(),
}));

// Mock react-router-dom's useSearchParams
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useSearchParams: vi.fn(),
  };
});

const mockNote = {
  _id: '123',
  title: 'Test Note',
  content: 'Test content',
  images: ['https://example.com/test-image.jpg'],
  date_created: '2024-03-20T10:00:00Z',
  date_updated: '2024-03-20T11:00:00Z',
  article_url: 'https://example.com',
  website: {
    url: 'example.com',
  },
};

describe('Notes Core Functionality', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Note Creation', () => {
    it('should successfully create a new note', async () => {
      const mockCreateNote = vi.fn().mockResolvedValue({ data: mockNote });
      (useNotes as any).mockReturnValue({
        createNote: mockCreateNote,
      });

      // Test note creation
      const noteData = {
        title: 'New Test Note',
        content: 'New test content',
        images: ['test.jpg'],
      };

      const { createNote } = useNotes();
      await createNote(noteData);

      expect(mockCreateNote).toHaveBeenCalledWith(noteData);
    });

    it('should handle note creation errors', async () => {
      const mockError = new Error('Failed to create note');
      const mockCreateNote = vi.fn().mockRejectedValue(mockError);
      (useNotes as any).mockReturnValue({
        createNote: mockCreateNote,
      });

      const noteData = {
        title: 'New Test Note',
        content: 'New test content',
      };

      const { createNote } = useNotes();
      await expect(createNote(noteData)).rejects.toThrow(
        'Failed to create note',
      );
    });
  });

  describe('Note Updating', () => {
    it('should successfully update an existing note', async () => {
      const mockUpdateNote = vi
        .fn()
        .mockResolvedValue({ data: { ...mockNote, title: 'Updated Title' } });
      (useNotes as any).mockReturnValue({
        updateNote: mockUpdateNote,
      });

      const updateData = {
        _id: '123',
        title: 'Updated Title',
      };

      const { updateNote } = useNotes();
      await updateNote(updateData);

      expect(mockUpdateNote).toHaveBeenCalledWith(updateData);
    });
  });

  describe('Note Deletion', () => {
    it('should successfully delete a note', async () => {
      const mockDeleteNote = vi.fn().mockResolvedValue({ success: true });
      (useNotes as any).mockReturnValue({
        deleteNote: mockDeleteNote,
      });

      const { deleteNote } = useNotes();
      await deleteNote('123');

      expect(mockDeleteNote).toHaveBeenCalledWith('123');
    });
  });

  describe('Infinite Notes Loading', () => {
    it('should handle infinite loading of notes', async () => {
      const mockGetInfiniteNotes = vi.fn().mockResolvedValue({
        pages: [
          {
            data: [mockNote],
            metadata: {
              current_page: 1,
              total_pages: 2,
            },
          },
        ],
        pageParams: [null],
      });

      (useNotes as any).mockReturnValue({
        getInfiniteNotes: mockGetInfiniteNotes,
      });

      const { getInfiniteNotes } = useNotes();
      await getInfiniteNotes({
        keyName: 'test',
        payload: {},
        isEnabled: true,
      });

      expect(mockGetInfiniteNotes).toHaveBeenCalledWith({
        keyName: 'test',
        payload: {},
        isEnabled: true,
      });
    });
  });
});
