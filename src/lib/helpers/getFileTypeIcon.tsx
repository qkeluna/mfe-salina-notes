import { File, Unknown } from '@/assets/icons';
import { supportedFormats } from '../constants';

const audioFile = ['audio'];
const videoFile = ['video'];
// const textFile = ['file'];
const youtubeFile = ['youtube'];
const facebookFile = ['facebook'];
const tuneinFile = ['tunein'];
const mixcloudFile = ['mixcloud'];
const soundcloudFile = ['soundcloud'];
const bbcFile = ['bbc'];
const twitchFile = ['twitch'];

// non pdf file
export const videoFiles = [
  'audio',
  'video',
  // ...textFile,
  ...facebookFile,
  ...youtubeFile,
  ...tuneinFile,
  ...mixcloudFile,
  ...soundcloudFile,
  ...bbcFile,
  ...twitchFile,
];

export const getFileTypeIcon = (file: File) => {
  const fileName = file.name.toLowerCase();
  if (fileName.endsWith('.pdf'))
    return <File color="#3090FB" width={40} height={40} />;
  if (fileName.match(/\.(doc|docx|txt)$/))
    return <File color="#3090FB" width={40} height={40} />;
  return <File color="#3090FB" width={40} height={40} />; // Default icon for unknown file types
};

export const getFileExtension = (fileName: string): string => {
  const parts = fileName.split('.');
  if (parts.length > 1) {
    return parts[parts.length - 1];
  }
  return '';
};

export const getFileTypeIcons = (fileName: string) => {
  const extension = getFileExtension(fileName).toLowerCase();
  if (extension === 'pdf')
    return <File color="#3090FB" width={40} height={40} />;
  if (['doc', 'docx', 'txt'].includes(extension))
    return <File color="#3090FB" width={40} height={40} />;
  return <File color="#3090FB" width={40} height={40} />; // Default icon for unknown file types
};

export const getFileTypeIconForAttachment = (type: string) => {
  if (!videoFiles.includes(type))
    return <File className="w-full text-[#3090FB]" />;

  return <Unknown className="w-full aspect-auto fill-slate-900" />;
};
