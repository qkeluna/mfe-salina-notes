/**
 * AllNotesFolder component fetches and displays a list of note folders.
 * It handles pagination and updates the folder store with fetched data.
 */
/* eslint-disable no-underscore-dangle */
import { useFolderService } from '@/dataServices/bebot/folder';
import { useEffect, useMemo } from 'react';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { Button } from '@/components/ui';
import SingleNoteFolder from './SingleNoteFolder';

const AllNotesFolder = () => {
  const { getInfiniteFolders } = useFolderService();
  const { setFolder } = useFolderStore(); // folder

  const {
    data: getAllFolders,
    refetch: refetchFolders,
    isRefetching: isRefechingFolders,
    fetchNextPage: fetchNextPageFolders,
    hasNextPage: hasNextPageFolders,
  } = getInfiniteFolders({ folder_type: 'notes', limit: 12, page: 1 }, true);

  /**
   * Memoized function to sort and flatten folder data by update date.
   */
  const getFolderData = useMemo(() => {
    if (getAllFolders) {
      const data = getAllFolders.pages.flatMap((queryPage) => queryPage.data);

      return data?.sort((a, b) => {
        const date1 = new Date(a.date_updated!).getTime();
        const date2 = new Date(b.date_updated!).getTime();

        return date2 - date1;
      });
    }
    return [];
  }, [getAllFolders]);

  /**
   * Fetches the next page of folders if available.
   */
  const handleNextPage = () => {
    if (hasNextPageFolders) {
      fetchNextPageFolders();
    }
  };

  useEffect(() => {
    if (getAllFolders?.pages[0].data.length) {
      setFolder({ hasFolders: true });
    }
  }, [getAllFolders]);

  useEffect(() => {
    setFolder({ refetch: refetchFolders });
  }, []);

  return (
    <>
      <div className="mb-4 flex flex-row gap-[5px] overflow-x-auto scrollbar pb-[5px]">
        {getFolderData.map((folderItem) => {
          return (
            <div
              key={folderItem._id}
              className="w-full min-w-[200px] inline-block"
            >
              <SingleNoteFolder {...folderItem} />
            </div>
          );
        })}
      </div>

      {hasNextPageFolders && !isRefechingFolders && (
        <Button
          id="show-more-button-notes"
          onClick={handleNextPage}
          variant="link"
        >
          Show More
        </Button>
      )}
    </>
  );
};

export default AllNotesFolder;
