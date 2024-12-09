/* eslint-disable no-plusplus */
/* eslint-disable no-param-reassign */
/* eslint-disable no-restricted-syntax */
import {
  AUDIO_FILES,
  EXTENSION_NAME_REGEX,
  FOOTNOTES_CONTAINER_REGEX,
  FOOTNOTES_REGEX,
  REDIRECT_TIMEOUT,
  TIMESTAMP_FORMTAT_REGEX,
  TRANSCRIPT_YT,
} from '../constants';
import { modalLang } from '../lang/modalLang';
import { MenuItem } from '../lang/myFIlesLang';
import { ITranscribeSchema } from '../typings/ISalina';
import { convertMimeToExtension } from './convertFileString';

/* eslint-disable no-case-declarations */
export const isObjectTrue = (object: Object) => {
  return !Object.values(object).every((item) => item);
};
export const isSomeObjectTrue = (object: Object) => {
  return Object.values(object).some((item) => item);
};

export const secondsToDuration = (time: number) => {
  const totalSeconds = Math.floor(time);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);

  const hourSuffix = totalHours === 1 ? 'hr' : 'hrs';
  const minuteSuffix = totalMinutes % 60 === 1 ? 'min' : 'mins';
  const secondSuffix = totalSeconds % 60 === 1 ? 'sec' : 'secs';

  const hourDuration = totalHours > 0 ? `${totalHours} ${hourSuffix}` : '';
  const minuteDuration =
    totalMinutes % 60 > 0 ? `${totalMinutes % 60} ${minuteSuffix}` : '';
  const secondDuration =
    totalSeconds % 60 > 0 ? `${totalSeconds % 60} ${secondSuffix}` : '';

  const durationParts = [hourDuration, minuteDuration, secondDuration].filter(
    Boolean,
  );

  return durationParts.join(' ');
};

export const toSeconds = (timeString: string) => {
  if (!TIMESTAMP_FORMTAT_REGEX.test(timeString)) return '';

  return timeString
    .split(':')
    .reduce((acc, time) => (60 * Number(acc) + Number(time)).toString());
};

export const timestampToSeconds = (timestamp: string): number => {
  // if (!timestamp) return ;

  if (!TIMESTAMP_FORMTAT_REGEX.test(timestamp)) return 0;

  const [hours, minutes, seconds, milliseconds] = timestamp
    .split(/[:.]/)
    .map(Number);
  const totalSeconds = hours * 3600 + minutes * 60 + seconds;
  return milliseconds ? totalSeconds + milliseconds / 1000 : totalSeconds;
};

export const timestampConverter = (timestamp: string) => {
  // if (!timestamp) return ;

  if (!TIMESTAMP_FORMTAT_REGEX.test(timestamp)) return {};

  const [hours, minutes, seconds] = timestamp.split(/[:.]/).map(Number);
  const totalSeconds = hours * 3600 + minutes * 60 + seconds;

  const totalMinutes = hours * 60 + minutes;

  return {
    seconds: totalSeconds,
    minutes: totalMinutes,
    hours,
  };
};

export const videoFileTypeChecker = (name: string) => {
  const splitName = name ? name.split('.') : [];
  const type = splitName[splitName.length - 1];

  const fileList = modalLang.uploadVideo.validVids
    .toLocaleLowerCase()
    .split(', ');

  const acceptedType = fileList;

  return acceptedType.includes(type);
};

export const fileTypeChecker = (name: string) => {
  const splitName = name.split('.');
  const type = splitName[splitName.length - 1];

  const fileList = modalLang.uploadFiles.validFiles.toLowerCase().split(', ');

  const acceptedType = fileList;

  return acceptedType.includes(type);
};

export const removeFileExtension = (fileName: string) => {
  return fileName.replace(EXTENSION_NAME_REGEX, '');
};

export const getHostname = (url: string) => {
  if (!url) return '';

  let newUrl: string = url;

  if (!/^https?:\/\//i.test(url)) {
    newUrl = `https://${url}`;
  }

  const urlParts = new URL(newUrl).hostname.split('.');

  if (urlParts.length <= 2) {
    return newUrl?.replace(/.+\/\/|www.|\..+/g, '');
  }

  return urlParts[1];
};

export const uploadFileTypeChecker = (name: string) => {
  const validateName = name || '';

  const match = validateName.match(EXTENSION_NAME_REGEX);

  const lowercaseAudioFiles = AUDIO_FILES.map((file) => file.toLowerCase());

  if (match) {
    const auioFile = lowercaseAudioFiles.includes(match[0].replace('.', ''));

    return auioFile ? 'audio' : 'video';
  }

  return 'video';
};

export const getFileTypeForTranscript = ({
  transcriptInfo,
}: {
  transcriptInfo: ITranscribeSchema;
}) => {
  if (transcriptInfo?.file_type !== TRANSCRIPT_YT) {
    return transcriptInfo?.upload_file_type;
  }
  return getHostname(transcriptInfo?.video_source);
};

export const getHostNamev2 = (url: string) => {
  return new URL(url).hostname.split('.')[1];
};

export const getVideoId = (url: string) => {
  const hostname = getHostname(url);

  switch (hostname) {
    case 'bbc':
    case 'twitch':
    case 'soundcloud':
      const twitch = url.split('/');
      return twitch[twitch.length - 1];
    case 'facebook':
    case 'youtube':
    case 'music':
    case 'tunein':
      const fbYtTunein = url.split('=');
      return fbYtTunein[fbYtTunein.length - 1];
    default:
      return 'none';
  }
};

export function formatBytes(bytes: number) {
  const decimals = 2;
  if (!+bytes) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['b', 'kb', 'mb', 'gb', 'tb', 'pb', 'eb', 'zp', 'yb'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / k ** i).toFixed(dm))}${sizes[i]}`;
}

const cleanString = async (response: string) => {
  const splitText = response.split('}{');
  const cleanText = splitText.map((item) =>
    item
      .replace(`"content": "`, '')
      .replace(/"$/, '')
      .replace('{', '')
      .replace('}', '')
      .replace('\\"', '"')
      .replace('\\n\\n', '\n\n')
      .replace('\\n', '\n')
      .replace('\\u', ''),
  );

  return cleanText;
};

export const parseResponse = async (response: string) => {
  const cleanText = await cleanString(response);

  cleanText.pop();
  cleanText.pop();

  return cleanText;
};

function timeStampKeyword(line: string) {
  return (
    line.startsWith('Timestamp') ||
    line.startsWith('TimeStamp') ||
    line.startsWith('Time:') ||
    line.startsWith('Start time -')
  );
}

export const secondsFormating = (seconds: string): string => {
  if (seconds.includes(':')) {
    const formattedSec = seconds.replace(':', '.');
    return formattedSec;
  }
  return seconds;
};

export const convertSecondsToTimestamp = (time: number) => {
  if (typeof time === 'string') return 'cannot convert string value';

  const totalMinutes = Math.floor(time / 60);

  const totalSecs = (time % 60).toFixed(3).padStart(6, '0');
  const totalHours = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, '0');
  const totalMins = (totalMinutes % 60).toString().padStart(2, '0');

  return `${totalHours}:${totalMins}:${totalSecs}`;
};

export const truncatedFileName = (values: {
  value: string;
  maxLength?: number;
}) => {
  const newName =
    values.value.length > 15
      ? `${values.value.slice(0, values.maxLength || 35)}...`
      : values.value;

  return newName;
};

export const redirectToHome = (callback?: () => void) => {
  setTimeout(() => {
    window.location.replace('/');
    if (callback) {
      callback();
    }
  }, REDIRECT_TIMEOUT);
};

export const extractServerErrorMessage = (error: any) => {
  if (!error) return {};

  const errorMessage = error;

  return {
    serverResponse:
      typeof errorMessage === 'object'
        ? errorMessage.response?.data.server_response
        : errorMessage,

    message:
      typeof errorMessage === 'object'
        ? errorMessage.response?.data.message
        : errorMessage,

    detail:
      typeof errorMessage === 'object'
        ? errorMessage.response?.data.detail
        : errorMessage,
  };
};

export const getTotalPercentage = (parameters: number[]) => {
  const percentage = parameters.reduce((accumulator, value) => {
    return accumulator + value / parameters.length;
  }, 0);
  return Math.floor(percentage);
};

export const getActiveSortName = ({
  menuItems,
  paramsValue,
}: {
  menuItems: MenuItem[];
  paramsValue: string;
}) => {
  const currentActive = menuItems.find(
    (active) => active.value === paramsValue,
  );
  return {
    label: currentActive?.label || '',
    value: currentActive?.value || '',
  };
};

export const extractTimestampStart = (urls: string[] | undefined) => {
  // Regular expression to match the timestamp_start parameter and its value

  if (urls === undefined) return [];

  // const regex = /timestamp_start=([^?]+)/;
  const regex = /reference=(\d+)/;

  // Extracting the timestamp start values using map()
  const timestampStarts = urls.map((url) => {
    const decodedUrl = decodeURIComponent(url);
    const match = decodedUrl.match(regex);
    if (match && match.length > 1) {
      return match[1].replace(/"/g, '');
    }
    return null; // or any other value to indicate no match
  });

  return timestampStarts;
};

export const convertSecondsToMinsAndHrs = (seconds: number) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = (seconds % 60).toFixed(2);

  if (hours > 0) {
    return `${hours} h, ${minutes}m, and ${remainingSeconds}s`;
  }
  if (minutes > 0) {
    return `${minutes}m and ${remainingSeconds}s`;
  }

  const secWithTwoDecimals = Number(seconds.toFixed(2));
  return `${
    seconds < 1 ? Math.round(secWithTwoDecimals * 100) : secWithTwoDecimals
  }s`;
};

// decode ICSll code
export const textAreaValue = (html: string) => {
  const txt = document.createElement('textarea');
  txt.innerHTML = html;
  return txt.value;
};

// const wordCounter = ({ text }: { text: string }) => {
//   return text.trim().split(/\s+/).length;
// };

export const generateInstructbotPayload = ({
  prompts,
  selectedOption,
  editableContentPrompts,
  fileAttachment,
}: {
  prompts: any[];
  selectedOption: string;
  editableContentPrompts: string;
  fileAttachment: File[];
}) => {
  const promptVariables = prompts?.map((prompt, index) => {
    const { tool, mode } = prompt;

    let variableValue = prompt.value;

    let fileIndexCounter = 0;
    let videoIndexCounter = 0;

    if (prompt.mode === 'multipleChoice') {
      variableValue = selectedOption;
    }

    const validVids = modalLang.uploadVideo.validVids
      .split(', ')
      .map((ext) => ext.trim());
    const filetype = convertMimeToExtension(fileAttachment[index]?.type);
    const isValidVid = validVids.includes(filetype);

    return {
      [prompt.key]: {
        value: variableValue,
        tool,
        mode,
        fileIndex:
          !isValidVid && mode === 'fileUpload' ? fileIndexCounter++ : null,
        videoIndex:
          isValidVid && mode === 'fileUpload' ? videoIndexCounter++ : null,
        isVideo: isValidVid,
      },
    };
  });

  const div = document.createElement('div');
  div.innerHTML = editableContentPrompts;

  div.querySelectorAll('span').forEach((span, index) => {
    if (prompts && prompts[index]) {
      const { key } = prompts[index];
      span.textContent = `{{${key}}}`;
    }
  });

  let instruction = div.textContent || '';
  instruction = instruction.replace(/(\r\n|\n|\r)/gm, ' ');
  instruction = instruction.trim();

  // const instruction = prompts?.map((prompt: any) => {
  //   const { key } = prompt;
  //   return `{{${key}}}`;
  // });

  return {
    promptVariables,
    instruction,
  };
};

export const instructFormInput = ({
  promptsInput,
}: {
  promptsInput: any[];
}) => {
  if (Array.isArray(promptsInput)) {
    const combinedKeyValuePair = promptsInput.map((item) => ({
      key: item.display_name,
      value: item.value,
      mode: item.mode,
      tool: item.tools,
    }));
    return combinedKeyValuePair;
  }
  return [];
};

export const displayFootNote = ({
  content,
  sources,
  isSharedInPublic,
}: {
  content: string;
  sources: any[];
  isSharedInPublic?: boolean;
}) => {
  const replacedContent = content
    .replace(FOOTNOTES_REGEX, '')
    .replace(/\s*"marker":\s*"End of Sources"*/, '');

  if (isSharedInPublic) {
    return replacedContent.replace(FOOTNOTES_CONTAINER_REGEX, '');
  }
  if (sources?.length === 0)
    return replacedContent.replace(FOOTNOTES_CONTAINER_REGEX, '');

  const result = replacedContent.replace(FOOTNOTES_CONTAINER_REGEX, (match) => {
    const innerRegex = /\[(\d+)\]/;
    const idRegex = /#\s*\((\d+)\)/;
    const numberMatch = innerRegex.exec(match);
    const idMatch = match.match(idRegex);

    // console.log({ numberMatch, idMatch });

    if (numberMatch && match[1] && idMatch) {
      const id = idMatch[1];
      const index = numberMatch[1];
      const source = sources.find((src) => src.source_id === Number(id));
      // console.log(`[${index}](${source.links})`);
      return source ? `[${index}](${source.links})` : '';
    }

    return '';
  });

  return result;
};

export const displayInitalFootnotes = ({
  regex,
  content,
}: {
  regex: RegExp;
  content: string;
}) => {
  // const initialSources: any[] = [];\

  const matches = content.match(regex);

  if (matches) {
    const match = matches[0];

    // console.log(match.replace(/^\s*"sources":\s*/, '').replace(/(\n)/g, ' '));

    // console.log({ match: match.replace(/(\n)/g, '') });
    // console.log({ match: match.replace(/(\n)/g, '') });

    try {
      const parsedContent = JSON.parse(
        match.replace(/^\s*"sources":\s*/, '').replace(/(\n)/g, ' '),
      ) as any[];

      if (parsedContent) {
        return parsedContent;
      }
    } catch (error) {
      // console.error('JSON Parse Error:', error);
    }

    return [];
  }

  return [];
};

export const generateMessageInstructMessagePromt = ({
  contentEditableValue,
  arrayPromts,
}: {
  contentEditableValue: string;
  arrayPromts: any[];
}) => {
  const div = document.createElement('div');
  div.innerHTML = contentEditableValue;

  div.querySelectorAll('span').forEach((span, index) => {
    if (arrayPromts && arrayPromts[index]) {
      const { key } = arrayPromts[index];
      span.textContent = `{{${key}}}`;
    }
  });

  let modifiedPrompt = div.textContent || '';
  modifiedPrompt = modifiedPrompt.replace(/(\r\n|\n|\r)/gm, ' ');
  modifiedPrompt = modifiedPrompt.trim();

  return modifiedPrompt;
};

// check if the user uses mobile device or not
export const isInMobileDevice = () => {
  const userAgent = window.navigator.userAgent.toLowerCase();
  const mobileDevices = [
    /android/i,
    /webos/i,
    /iphone/i,
    /ipad/i,
    /ipod/i,
    /blackberry/i,
    /windows phone/i,
  ];

  return mobileDevices.some((device) => userAgent.match(device));
};
