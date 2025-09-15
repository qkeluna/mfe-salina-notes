import { File2, Tunein, Unknown } from '@/assets/icons';

// const audioFile = ['audio'];
// const videoFile = ['video'];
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

export const getFileTypeIcon = (type: string) => {
  if (!videoFiles.includes(type)) return <File2 className="w-full" />;

  if (tuneinFile.includes(type))
    return <Tunein className="w-full aspect-square fill-slate-800" />;

  return <Unknown className="w-full aspect-auto fill-slate-900" />;
};

export const getFileTypeIconForAttachment = (type: string) => {
  if (!videoFiles.includes(type)) return <File2 className="w-full" />;

  return <Unknown className="w-full aspect-auto fill-slate-900" />;
};
