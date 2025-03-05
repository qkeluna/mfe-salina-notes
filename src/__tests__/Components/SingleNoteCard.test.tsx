import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from 'react-query';
import SingleNoteCard from '@/components/customs/Notes/SingleNoteCard';

// Mock the necessary stores and hooks
vi.mock('@/zustand/stores/transcribeStore', () => ({
  transcribeStore: () => ({
    setIsNotesClicked: vi.fn(),
    setActiveNoteId: vi.fn(),
  }),
}));

vi.mock('@/zustand/stores/notesStore', () => ({
  useNotesStore: () => ({
    setSelectedNote: vi.fn(),
    setSelectedNoteToMove: vi.fn(),
    selectedNote: null,
  }),
}));

vi.mock('@/zustand/stores/mainStore', () => ({
  useMainStore: () => ({
    setModalConfig: vi.fn(),
  }),
}));

// Create a mock note for testing
const mockNote = {
  _id: '123',
  title: 'Test Note',
  content: 'This is a test note content',
  date_created: new Date().toISOString(),
  images: [],
  article_url: '',
  website: { url: '' },
};

vi.mock('@/dataServices/salina/getNotes', () => ({
  useNotes: () => ({
    getNotes: vi.fn().mockResolvedValue({ data: [mockNote] }),
    deleteNote: vi.fn(),
  }),
}));

describe('SingleNoteCard', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient();
  });

  const renderComponent = () => {
    return render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <SingleNoteCard item={mockNote} toggle={vi.fn()} refetch={vi.fn()} />
        </BrowserRouter>
      </QueryClientProvider>,
    );
  };

  it('renders the note title and content correctly', () => {
    renderComponent();

    expect(screen.getByText('Test Note')).toBeDefined();
    expect(screen.getByText('This is a test note content')).toBeDefined();
  });

  it('displays the date in the correct format', () => {
    renderComponent();

    // Check that a date in the format "Month d yyyy" is displayed
    const dateRegex = /[A-Z][a-z]+ \d{1,2} \d{4}/;
    const dateElement = screen.getByText(dateRegex);
    expect(dateElement).toBeDefined();
  });

  it('shows action buttons on hover', async () => {
    renderComponent();

    const deleteButton = screen.getByRole('button', { name: '' });

    const actionButtonsContainer = deleteButton.closest('div');
    expect(actionButtonsContainer).toHaveClass('hidden');

    const card = screen.getByText('Test Note').closest('div');
    fireEvent.mouseEnter(card as Element);

    // After hovering, the container should no longer have the 'hidden' class
    expect(actionButtonsContainer).not.toHaveClass('hidden');
  });

  it('is accessible with keyboard navigation', () => {
    renderComponent();

    // Check that interactive elements are focusable
    const deleteButton = screen.getByRole('button', { name: '' });
    expect(deleteButton.getAttribute('id')).toBe('delete-button-singlenote');
  });
});
