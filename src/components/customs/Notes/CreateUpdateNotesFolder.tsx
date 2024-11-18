/**
 * CreateUpdateNotesFolder component provides a user interface for creating or updating
 * a notes folder. It handles form validation, folder creation, and folder updates.
 *
 * @component
 * @param {Object} props - Component properties.
 * @param {Object} props.folder - The folder object containing details like folderName, folderId, and method.
 * @param {Function} props.closeModal - Function to close the modal.
 * @param {Function} props.resetFolder - Function to reset the folder state.
 */
/* eslint-disable no-console */
/* eslint-disable jsx-a11y/label-has-associated-control */
import { Button, Input } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { useFolderService } from '@/dataServices/bebot/folder';
import { toastLang } from '@/lib/lang/toastLang';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import _ from 'lodash';
import { useRef, useState } from 'react';

const CreateUpdateNotesFolder = () => {
  const { folder, resetFolder } = useFolderStore();
  const { closeModal } = useMainStore(['closeModal']);
  const { addFolder, updateFolder } = useFolderService();
  const inputRef = useRef<HTMLInputElement>(null);

  const [validate, setValidate] = useState({
    folderName: false,
  });

  const [isCreatingFolder, setIsCreatingFolder] = useState(false);

  /**
   * Validates the form values to ensure the folder name is not empty and has changed.
   */
  const validateFormValues = () => {
    const inputValue = inputRef?.current?.value.trim();
    setValidate({
      folderName: !!inputValue && inputValue !== folder.folderName,
    });
  };

  /**
   * Handles the creation of a new folder.
   * It validates the input and calls the addFolder service.
   */
  const createFolder = async () => {
    try {
      if (inputRef && inputRef.current) {
        const { value } = inputRef.current;
        if (value === '') return;

        await addFolder({ folder_name: value, folder_type: 'notes' });

        if (folder.refetch) {
          folder.refetch();
        }

        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Folder successfully created!',
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsCreatingFolder(false);
      resetFolder();
      closeModal();
    }
  };

  /**
   * Handles the update of an existing folder.
   * It validates the input and calls the updateFolder service.
   */
  const handleUpdateFolder = async () => {
    try {
      if (inputRef && inputRef.current) {
        const { value } = inputRef.current;
        if (value === '') return;
        await updateFolder({ folder_name: value, folder_id: folder.folderId });
        if (folder.refetch) {
          folder.refetch();
        }
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Folder updated successfully!',
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsCreatingFolder(false);
      resetFolder();
      closeModal();
    }
  };

  /**
   * Handles the form submission based on the folder method (create or update).
   */
  const handleSubmit = async () => {
    setIsCreatingFolder(true);

    // create folder
    if (folder.method === 'create') {
      createFolder();
    }

    if (folder.method === 'update') {
      handleUpdateFolder();
    }
  };

  const debounceHandler = _.debounce(validateFormValues, 500);

  return (
    <div>
      <label htmlFor="createNewFolder-myfiles">
        <p className="font-bold text-[1.3rem] mb-2">
          {`${folder.method === 'create' ? 'Create New' : 'Rename'} Folder`}
        </p>
        <Input
          ref={inputRef}
          type="text"
          defaultValue={`${
            folder.method === 'update' ? folder.folderName : ''
          }`}
          id="createNewFolder-myfiles"
          name="createNewFolder-myfiles"
          placeholder={`${
            folder.method === 'create' ? 'Create New' : 'Rename'
          } Folder`}
          onChange={debounceHandler}
        />
      </label>

      <div className="flex justify-end gap-1 mt-5">
        <Button
          id="cancel-create-folder-button-notes"
          variant="outline"
          onClick={() => {
            closeModal();
            resetFolder();
          }}
        >
          Cancel
        </Button>
        <Button
          id="submit-create-folder-button-notes"
          disabled={isCreatingFolder || !validate.folderName}
          loading={isCreatingFolder}
          onClick={handleSubmit}
        >
          {folder.method === 'create' ? 'Create' : 'Submit'}
        </Button>
      </div>
    </div>
  );
};

export default CreateUpdateNotesFolder;
