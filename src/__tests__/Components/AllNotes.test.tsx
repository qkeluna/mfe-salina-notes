/* eslint-disable no-underscore-dangle */
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from 'react-query';
import AllNotes from '@/components/customs/Notes/AllNotes';

// Create mock data
const mockNotes = [
  {
    _id: '1',
    title: 'Note 1',
    content: 'Content 1',
    date_created: new Date().toISOString(),
    images: [],
    article_url: '',
    website: { url: '' },
  },
  {
    _id: '2',
    title: 'Note 2',
    content: 'Content 2',
    date_created: new Date().toISOString(),
    images: [],
    article_url: '',
    website: { url: '' },
  },
];

vi.mock('@/components/customs/Notes/SingleNoteCard', () => ({
  default: ({ item }: { item: any }) => (
    <div data-testid={`note-card-${item._id}`}>
      <div>{item.title}</div>
      <div>{item.content}</div>
    </div>
  ),
}));

vi.mock('@/dataServices/salina/getNotes', () => ({
  useNotes: () => ({
    createNote: vi.fn(),
    getInfiniteNotes: () => ({
      data: {
        pages: [{ data: mockNotes }],
      },
      isLoading: false,
      hasNextPage: false,
      fetchNextPage: vi.fn(),
      isFetchingNextPage: false,
      refetch: vi.fn(),
    }),
  }),
}));

vi.mock('@/zustand/stores/notesStore', () => ({
  useNotesStore: () => ({
    setToggleView: vi.fn(),
    setNotes: vi.fn(),
    notes: [],
  }),
}));

vi.mock('react-intersection-observer', () => ({
  useInView: () => ({
    ref: vi.fn(),
    inView: false,
  }),
}));

describe('AllNotes', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false,
        },
      },
    });
  });

  const renderComponent = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AllNotes />
        </BrowserRouter>
      </QueryClientProvider>,
    );
  };

  it('renders notes correctly', async () => {
    renderComponent();

    await waitFor(() => {
      // Check for the note cards by test ID
      expect(screen.getByTestId('note-card-1')).toBeDefined();
      expect(screen.getByTestId('note-card-2')).toBeDefined();

      // Check for the note titles
      expect(screen.getByText('Note 1')).toBeDefined();
      expect(screen.getByText('Note 2')).toBeDefined();
    });
  });

  it('displays notes in a grid layout', async () => {
    renderComponent();

    await waitFor(() => {
      // Find the container that should have the grid class
      const gridContainer = screen
        .getByTestId('note-card-1')
        .closest('div.grid');
      expect(gridContainer).toBeDefined();
      expect(gridContainer?.classList.contains('grid')).toBe(true);
    });
  });
});
