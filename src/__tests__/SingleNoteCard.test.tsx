import SingleNoteCard from '@/components/customs/Notes/SingleNoteCard';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { format } from 'date-fns';
import { QueryClient, QueryClientProvider } from 'react-query';
import { BrowserRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

// Mock the necessary modules and hooks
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

vi.mock('@/dataServices/salina/getNotes', () => ({
  useNotes: () => ({
    getNotes: vi.fn().mockResolvedValue({ data: [{ _id: '123' }] }),
    deleteNote: vi.fn(),
  }),
}));

const mockItem = {
  _id: '123',
  title: 'Test Note',
  content: 'Test content',
  images: ['https://example.com/test-image.jpg'],
  date_created: '2024-03-20T10:00:00Z',
  article_url: 'https://example.com',
  website: {
    url: 'example.com',
  },
};

const queryClient = new QueryClient();

const renderComponent = (props = {}) => {
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <SingleNoteCard
          item={mockItem}
          toggle={vi.fn()}
          refetch={vi.fn()}
          {...props}
        />
      </BrowserRouter>
    </QueryClientProvider>,
  );
};

describe('SingleNoteCard', () => {
  it('displays the note image when provided', () => {
    renderComponent();
    const image = screen.getByAltText('');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', mockItem.images[0]);
  });

  it('displays the formatted date', () => {
    renderComponent();
    const formattedDate = format(
      new Date(mockItem.date_created).setHours(
        new Date(mockItem.date_created).getHours() + 8,
      ) || new Date(),
      'MMMM d yyyy',
    );
    const date = screen.getByText(formattedDate);
    expect(date).toBeInTheDocument();
  });

  it('shows action buttons on hover', async () => {
    const { container } = renderComponent();
    const titleElement = screen.getByText('Test Note');
    const cardElement = titleElement.closest('div.hover\\:cursor-pointer');
    expect(cardElement).toBeInTheDocument();

    // Trigger hover
    fireEvent.mouseEnter(cardElement!);

    // Check if buttons container becomes visible
    const actionButtonsContainer = container.querySelector(
      '.flex.gap-3.items-center',
    );
    expect(actionButtonsContainer).not.toHaveClass('hidden');
  });

  it('displays website favicon when article_url is provided', () => {
    renderComponent();
    const favicon = screen.getByRole('img', { name: 'salina_logo' });
    expect(favicon).toHaveAttribute(
      'src',
      'https://www.google.com/s2/favicons?domain=example.com',
    );
  });
});
