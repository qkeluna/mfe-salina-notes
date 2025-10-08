/* eslint-disable import/no-cycle */
/* eslint-disable no-underscore-dangle */
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { motion } from 'framer-motion';
import CardHoverWrapper from '../Wrappers/CardHoverWrapper';
import SelectedFileModal from './SelectedFileModal';

interface FileObjectsCardProps {
  fileObjects: Array<{
    _id: string;
    file_name: string;
    file_type: string;
    file_size: number;
    status: string;
    progress_bar: number;
    date_created: string;
    date_updated: string;
    uploaded_by: string;
    is_default: boolean;
  }>;
  className?: string;
}

const SingleAttachmentCard = ({
  fileObjects,
  className,
}: FileObjectsCardProps) => {
  const { setModalConfig } = useMainStore(['setModalConfig']);

  const handleFileClick = (fileObj: any) => {
    // Transform the file object to match the expected structure for SelectedFileModal
    const selectedItem = {
      ...fileObj,
      itemType: 'file' as const,
      // Add any additional properties that SelectedFileModal might expect
    };

    setModalConfig({
      modalOpen: true,
      modalChildren: <SelectedFileModal selectedItem={selectedItem} />,
      modalClass: 'w-[min(90%,43rem)] p-0 overflow-hidden',
    });
  };

  if (!fileObjects || fileObjects.length === 0) {
    return (
      <div
        className={cn(
          'flex items-center justify-center rounded-lg border border-stroke-card bg-background-main p-6',
          className,
        )}
      >
        <p className="text-text-placeholder">No files attached</p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      {/* <h3 className="text-text-primary mb-4 text-lg font-semibold">
        Attached Files ({fileObjects.length})
      </h3> */}

      {fileObjects.map((fileObj, index) => (
        <CardHoverWrapper
          key={fileObj._id}
          className="group/file-card max-h-[100px] max-w-[450px] cursor-pointer overflow-hidden rounded-lg"
          onClick={() => handleFileClick(fileObj)}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center rounded-lg bg-single-file p-4 transition-all duration-200 hover:shadow-shadowSubtle"
          >
            <div className="flex items-start justify-between gap-1">
              {/* File Icon and Info */}
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <div className="min-w-0 flex-1">
                  <h4
                    className="text-text-primary truncate font-semibold"
                    title={fileObj.file_name}
                  >
                    {fileObj.file_name}
                  </h4>

                  <div className="text-text-secondary mt-1 flex items-center gap-2 text-sm">
                    <span className="text-sm">Click to open</span>
                    <span>•</span>
                    <span className="uppercase">{fileObj.file_type}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </CardHoverWrapper>
      ))}
    </div>
  );
};

export default SingleAttachmentCard;
