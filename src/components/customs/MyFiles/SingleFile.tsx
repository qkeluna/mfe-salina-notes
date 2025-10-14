/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable @typescript-eslint/naming-convention */
import { ChatBubbleIcon, ThreeVerticalDots } from '@/assets/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { markDownElements } from '@/hooks/useMarkDown';
import { getFileTypeIcon, videoFiles } from '@/lib/static/myFiles/fileType';
import { IFiles } from '@/lib/typings/IFile';
import { cn, getDateDistanceV1 } from '@/lib/utils';
import { useFileStore } from '@/zustand/stores/fileStore';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Img } from 'react-image';
import ReactMarkdown from 'react-markdown';
import { useMutation } from 'react-query';
import remarkGfm from 'remark-gfm';
// import { ellipseText } from '@/lib/helpers/ellipseText';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
// import { socket } from '@/socket';
// import { getVideoThumnailIDB } from '@/lib/helpers/localforagehelper';
import Move from '@/assets/icons/Move';
import { Button } from '@/components/ui';
import { useTheme } from '@/components/ui/theme-provider';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useNavigate } from 'react-router';
import { useLocation, useParams } from 'react-router-dom';
import DropdownSort from '../Agents/DropdownSort/DropdownSort';
import { useWebSocket } from '../Wrappers/WebsocketProvider';
import FileMenus from './FileMenus';
import MoveToFolderModal from './MoveToFolderModal';
import ViewChatsModal from './ViewChatsModal';

type Props = { refetch: boolean; filesLenght?: number } & IFiles;

const SingleFile = (props: Props) => {
  const {
    file_type,
    file_name,
    date_created,
    date_updated,
    refetch,
    _id,
    transcription_data,
    description,
    thumbnail_sources,
    transcription_id,
    platform,
    filesLenght,
    user_total_chat_count,
    chat_rooms,
    foldered_by_user,
    is_default,
    worknote_id,
  } = props;

  const { pathname } = useLocation();
  const { folderIdPath } = useParams();
  const navigate = useNavigate();
  const { socket } = useWebSocket();
  const { isListLayout, setSingleFile, setCurrentFileId, multipleFileId } =
    useFileStore();

  const { selectedFiles, setSelectedFiles, addMyFilesModalOpen } =
    useMyFilesStore();
  // const { getURL } = bebotUploadService();
  // const { mutateAsync: getUrlMutation, isLoading: isLoadingPdfUrl } =
  //   useMutation(getURL);

  const { setCurrentRoomId } = useChatroomStore();
  const {
    setShowDocumentChat,
    setShowPdfViewer,
    setModalConfig,
    setShowActivitySidebar,
  } = useMainStore([
    'setShowDocumentChat',
    'setShowPdfViewer',
    'setShowActivitySidebar',
    'setModalConfig',
  ]);
  const { setVideoLink } = transcribeStore(['setVideoLink']);
  const { createChatRoom, getInfiniteChatrooms } = bebotChatroomService();
  const { mutateAsync: createChatroomMutation } = useMutation(createChatRoom);

  const { theme } = useTheme();

  const [fetchChatRoomData] = useState(false);

  const isSelectedToAddFiles = selectedFiles.includes(_id!);

  const { data: chatRoomData, isLoading: isChatroomsLoading } =
    getInfiniteChatrooms({
      payload: { file_id: _id || '', limit: 10 },
      enabled: fetchChatRoomData,
    });

  const createChatRoomFn = async ({ file_id }: { file_id?: string }) => {
    const payload = {
      file_id,
    };

    try {
      const response = await createChatroomMutation({
        ...payload,
        platform: 'unified',
      });

      const roomId = response.data;

      setCurrentRoomId(roomId);
      setCurrentFileId(file_id!);

      navigate(
        `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${_id}&rid=${roomId}`,
        {
          replace: true,
          // state: { prevPath: pathname, prevPathName: pathname },
        },
      );
      setVideoLink('');
    } catch (error) {
      console.error(error);
    }
  };
  const [thumbnail] = useState<string>();
  const [isFromLocalFile] = useState(false);

  // const viewPdf = async () => {
  //   if (videoFiles.includes(file_type!)) return;

  //   try {
  //     const response: any = await getUrlMutation({ file_id: [_id] });

  //     setPdfViewerDetailes({
  //       url: response?.data?.[0]?.url,
  //       fileName: response?.data?.[0]?.file_name,
  //       fileId: response?.data?.[0]?._id,
  //     });

  //     setIsListLayout(true);
  //   } catch (error) {
  //     const { message } = extractServerErrorMessage(error);

  //     toast({
  //       variant: 'destructive',
  //       title: toastLang.error,
  //       description: message || errorLang.tryAgain,
  //     });
  //   }
  // };

  const clickFile = () => {
    // console.log(file_type);
    setVideoLink('');
    if (videoFiles.includes(file_type!)) {
      if (isFromLocalFile) {
        navigate(
          `${MAIN_ROUTES.VIDEO_UPLOAD}/transcription?processId=${transcription_id}&fileId=${_id}`,
          {
            replace: true,
            state: { prevPath: pathname, prevPathName: pathname },
          },
        );

        socket.emit('join_room', transcription_id);
        return;
      }

      navigate(
        `${MAIN_ROUTES.VIDEO_UPLOAD}/transcription?processId=${transcription_id}&fileId=${_id}`,
        {
          replace: true,
          state: { prevPath: pathname, prevPathName: pathname },
        },
      );

      socket.emit('join_room', transcription_id);
      return;
    }
    // if (videoFiles.includes(file_type!) && file_type !== 'video') {
    //   navigate(
    //     `${MAIN_ROUTES.TRANSCRIPTION}/transcript?processId=${transcription_id}&fileId=${_id}`,
    //     {
    //       replace: true,
    //       state: { prevPath: pathname, prevPathName: pathname },
    //     },
    //   );

    //   socket.emit('join_room', transcription_id);
    //   return;
    // }
    // if (pdfViewerDetailes.fileId !== _id && !isLoadingPdfUrl) {
    //   //   // setFetchChatRoomData(true);

    //   viewPdf();
    if (chat_rooms.length === 0) {
      createChatRoomFn({ file_id: _id! });
    }
    if (chat_rooms.length === 1) {
      navigate(
        `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${_id}&rid=${chat_rooms[0]._id}`,
        {
          replace: true,
          // state: { prevPath: pathname, prevPathName: pathname },
        },
      );
      return;
    }
    if (chat_rooms.length > 1) {
      navigate(
        `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${_id}`,
        {
          replace: true,
          // state: { prevPath: pathname, prevPathName: pathname },
        },
      );
    }

    // if (pdfViewerDetailes.fileId !== _id && !isLoadingPdfUrl) {
    //   //   // setFetchChatRoomData(true);

    //   viewPdf();
    // }
  };
  // const retrieveThumbnail = async () => {
  //   const videoData = await getVideoData('files', _id);
  //   return videoData.thumbnail || undefined;
  // };

  const extractThumbnail = () => {
    if (file_type === 'youtube') {
      const url = transcription_data?.video_source;
      const regex = /(?:\?v=([^&]+)|\/shorts\/([^&]+))/;
      const match = url?.match(regex);
      // const match = url?.match(/[?&]v=([^&]+)|shorts\/([^&]+)/);
      const videoId = match ? match?.[1] ?? match?.[2] : '';

      // return `https://i.ytimg.com/vi_webp/${videoId}/maxresdefault.webp`;

      // return `https://i3.ytimg.com/vi/${videoId}/maxresdefault.jpg`;

      // return `http://i3.ytimg.com/vi/${videoId}/sddefault.jpg`;

      return `http://i3.ytimg.com/vi/${videoId}/hqdefault.jpg`;

      // return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    }

    if (thumbnail_sources && platform === 'bebot') {
      return thumbnail_sources.large;
    }

    if (thumbnail_sources) {
      return thumbnail_sources.small;
    }

    return '';
    // return <Audio2 />;
  };

  const extractDescription = () => {
    if (description?.length !== 0) {
      const content = description?.[0]?.content!;
      const descriptionPattern = /\*\*Brief\*\*([\s\S]*)/g;
      // const pattern = /\*\*Number of Pages\*\*\s+\d+\s+(.*)/s;
      // const match1 = description?.[0].content.match(pattern);
      const match = content.match(descriptionPattern);
      // const a = pattern.exec(description?.[0]?.content!);
      // console.log(match1);

      // console.log(content);

      // const pattern = /\*\*Duration:?\*\*\s+\d+\s+(.*)/s;
      // const match = content.match(pattern);

      // console.log(match);
      return match?.[0].replace(/\n/g, ' ').replace(/\*\*Brief\*\*/, '') || '';
    }

    return '';
  };

  const getDisplayFileType = () => {
    if (worknote_id) return 'Worknote';
    if (videoFiles.includes(file_type!)) return file_type;
    return 'PDF';
  };

  type CardScoreType = {
    chats: number;
    max_chats: number;
    max_desc_line: number;
    min_desc_line: number;
    height_step: Number;
  };

  const getCardScore = ({
    chats,
    max_chats,
    max_desc_line,
    min_desc_line,
    height_step,
  }: CardScoreType) => {
    // # Ensure chats don't go below zero
    const determineNumberOfChats = Math.max(chats, 0);

    // # Calculate a score between 0 and 1 based on the number of chats relative to max
    const numberOfLinesPercentage =
      (determineNumberOfChats / max_chats) * max_desc_line;

    // # Quantize the score using round and multiplication
    const descriptionLines =
      Math.round(numberOfLinesPercentage / Number(height_step)) *
      Number(height_step);

    // added line
    if (descriptionLines > max_desc_line) {
      return max_desc_line;
    }

    if (descriptionLines > min_desc_line) {
      return descriptionLines;
    }

    return min_desc_line;
  };

  const isFileInChatroom = multipleFileId?.includes(_id);

  useEffect(() => {
    if (fetchChatRoomData && !isChatroomsLoading) {
      const data = chatRoomData?.pages?.[0]?.data?.length ?? 0;

      if (data > 1) {
        navigate(
          `${MAIN_ROUTES.DOCUMENT.VIEW}/${MAIN_ROUTES.DOCUMENT.CHAT}?fileId=${_id}`,
          {
            replace: true,
            state: { prevPath: pathname, prevPathName: pathname },
          },
        );
      } else {
        setShowDocumentChat(true);
        setShowPdfViewer(true);
        setShowActivitySidebar(false);
        createChatRoomFn({ file_id: _id! });
      }
    }
  }, [fetchChatRoomData, isChatroomsLoading, chatRoomData]);

  useEffect(() => {
    if (transcription_id) {
      // deleted hhm
    }
  }, []);

  return (
    <>
      {isListLayout && (
        <div className="flex flex-wrap items-center gap-2 border-b border-t border-stroke-card px-4 py-2 min-[850px]:flex-nowrap">
          <div className="flex w-full items-center gap-4 bg-red-500/0 min-[850px]:w-[65%]">
            <div
              className={cn(
                'w-[1.5rem] flex-shrink-0',
                file_type === 'audio' && 'w-[1.1rem]',
                file_type === 'facebook' && 'w-[2rem]',
              )}
            >
              {getFileTypeIcon(file_type!)}
            </div>
            <div className="overflow-hidden bg-red-500/0">
              <p
                className={cn('cursor-pointer truncate bg-red-500/0')}
                title={file_name}
                onClick={clickFile}
              >
                {file_name}
                {/* {ellipseText(file_name!, 48)} */}
              </p>
            </div>
          </div>

          <div className="ml-0 flex w-full items-center justify-between gap-4 min-[850px]:ml-auto min-[850px]:justify-end">
            <p className="flex-shrink-0 text-xs text-black/90">
              Last opened {getDateDistanceV1(date_updated!, { h: 8 }, true)}
            </p>
            <DropdownSort
              disabled={refetch}
              icon={
                <ThreeVerticalDots className={cn('w-[1rem] text-black/90')} />
              }
              sortChildren={<FileMenus {...props} />}
              buttonClassName="border-none shadow-none focus-visible:ring-slate-950/0 bg-transparent hover:bg-transparent p-0"
            />
          </div>
        </div>
      )}

      {!isListLayout && (
        <motion.div
          className={cn(
            'stom-shadow isolate cursor-pointer overflow-hidden rounded-md bg-card-main shadow-sm transition duration-500 hover:shadow-xl',
            isSelectedToAddFiles &&
              addMyFilesModalOpen &&
              'border border-primary-500',
            addMyFilesModalOpen &&
              isFileInChatroom &&
              'cursor-not-allowed opacity-30 hover:shadow-none',
          )}
          onClick={() => {
            if (!isSelectedToAddFiles && addMyFilesModalOpen) {
              setSelectedFiles([...selectedFiles, _id!]);
            } else if (isSelectedToAddFiles && addMyFilesModalOpen) {
              const filteredArray = selectedFiles.filter(
                (item) => item !== _id,
              );
              setSelectedFiles(filteredArray);
            } else {
              clickFile();
            }
          }}
        >
          <motion.div
            initial={{
              height: '10rem',
            }}
            animate={{
              height: 'auto',
            }}
            transition={{
              height: { delay: 0, duration: 0.4 },
            }}
            className="bg-slate-900/10 dark:bg-slate-50/10"
          >
            {file_type === 'audio' ? (
              <div className="flex h-[10rem] items-center justify-center bg-background-main" />
            ) : (
              <Img
                src={thumbnail ?? extractThumbnail()}
                decode={false}
                loader={
                  <Skeleton className="h-[10rem] w-full rounded-none bg-slate-900/10" />
                }
                // isLoading={true}
                // onLoad={() => setLoading(false)}
                container={(children) => {
                  return (
                    <motion.div
                      className="w-full"
                      initial={{
                        height: '10rem',
                        opacity: 0,
                      }}
                      animate={{
                        // height: 'auto',
                        height: `${videoFiles.includes(file_type!) ? 'auto' : '10rem'}`,
                        opacity: 1,
                      }}
                      transition={{
                        height: { delay: 0, duration: 0.4 },
                        opacity: { delay: 0.5, duration: 0.4 },
                      }}
                    >
                      {children}
                    </motion.div>
                  );
                }}
                loading="lazy"
                unloader={
                  <Skeleton className="h-[10rem] w-full rounded-none" />
                }
                // className="w-full max-h-[20rem] h-auto object-cover border border-solid border-b-0"
                className="h-auto max-h-[20rem] w-full object-cover"
              />
            )}
          </motion.div>

          <div
            className={cn(
              'relative z-10 border-t-2 border-stroke-card bg-card-main p-3 pt-1 text-text-paragraph hover:bg-hover-collection-card',
              isSelectedToAddFiles &&
                addMyFilesModalOpen &&
                `${theme === 'light' ? 'bg-hover-collection-card' : 'bg-hover-collection-card'}`,
            )}
          >
            <div className="my-1 flex w-full items-center gap-[.5rem] bg-red-500/0">
              <div
                className={cn(
                  'aspect-square w-[1.5rem] flex-shrink-0 bg-red-500/0',
                  file_type === 'audio' && 'w-[1.5rem]',
                  file_type === 'facebook' && 'w-[2rem]',
                  file_type === 'mixcloud' && 'w-[2.5rem]',
                  file_type === 'soundcloud' && 'w-[2.5rem]',
                  file_type === 'bbc' && 'w-[3rem]',
                  file_type === 'twitch' && 'w-[2rem]',
                )}
              >
                {getFileTypeIcon(file_type!)}
              </div>

              <div className="w-[80%] bg-red-500/0">
                <p
                  className={cn(
                    'flex-1 truncate bg-red-500/0 text-[.9rem] font-medium capitalize',
                  )}
                >
                  {getDisplayFileType()}
                </p>
              </div>

              <p
                className={cn(
                  'text-nowrap text-[.7rem] font-medium text-[#606060]',
                  addMyFilesModalOpen && 'hidden',
                )}
              >
                Last Opened {getDateDistanceV1(date_updated!, { h: 8 }, true)}
              </p>
            </div>
            <div className="mx-auto w-[100%] bg-blue-500/0">
              <div className="">
                <p title={file_name} className="truncate font-semibold">
                  {file_name}
                </p>
                {description?.length !== 0 && (
                  // <p className="break-words line-clamp-2 text-[.8rem]">
                  //   {description?.[0]?.content}
                  // </p>

                  <div
                    style={{
                      overflow: 'hidden',
                      display: '-webkit-box',
                      WebkitBoxOrient: 'vertical',
                      WebkitLineClamp: getCardScore({
                        chats: user_total_chat_count,
                        height_step: 1,
                        max_chats: filesLenght || 0,
                        max_desc_line: 4,
                        min_desc_line: 1,
                      }),
                    }}
                    title={extractDescription()}
                  >
                    <ReactMarkdown
                      className="mt-1 text-[.7rem]"
                      children={extractDescription()}
                      remarkPlugins={[remarkGfm]}
                      components={markDownElements({
                        customP:
                          'line whitespace-wrap mb-0 break-words text-[12px] leading-[18px]',
                        customA: 'mb-6 text-[.5rem] leading-[1.5rem] underline',
                        customH1:
                          'mb-7 mt-10 leading-[1.5rem] text-[1.5rem] font-bold',
                        customH2:
                          'mb-5 mt-10 leading-[1.5rem] text-[1.3rem] font-semibold',
                        customH3:
                          'mb-2 mt- leading-[1.5rem] text-[1em] font-semibold',
                        customH4:
                          'mb-2 mt- leading-[1.5rem] text-[1em] font-semibold',
                        // customPre: 'auto w-max-[5rem]',
                      })}
                    />
                  </div>
                )}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 bg-red-500/0 text-[.7rem] text-placeholder-main">
                <p className="flex items-center gap-1 bg-red-500/0">
                  <Clock className="aspect-square w-[.7rem] translate-y-[.05rem]" />
                  {getDateDistanceV1(date_created!, { h: 8 }, true, true)}
                </p>
                {/* getDateDistanceV1(chat.date_created, { h: 8 }) */}
                {/* <div className="aspect-square w-[.3rem] bg-[#606060] rounded-full" /> */}
                {addMyFilesModalOpen ? (
                  <p className="text-nowrap text-[.7rem] font-medium text-[#606060]">
                    Last Opened{' '}
                    {getDateDistanceV1(date_updated!, { h: 8 }, true)}
                  </p>
                ) : (
                  <div className={cn('flex items-center')}>
                    <Button
                      id="view-chats-button-single-file"
                      variant="ghost"
                      className="h-fit w-fit rounded-full p-1 hover:bg-hover-main hover:text-text-paragraph"
                      icon={
                        <ChatBubbleIcon className="size-4 stroke-icon-main" />
                      }
                      onClick={(e) => {
                        e.stopPropagation();
                        setVideoLink('');
                        setSingleFile({ fileId: _id });
                        setModalConfig({
                          modalOpen: true,
                          modalChildren: (
                            <ViewChatsModal
                              processId={transcription_id!}
                              fileId={_id!}
                              fileType={file_type!}
                            />
                          ),
                          modalClass: 'w-[40rem] pt-4 px-6 pb-8',
                        });
                      }}
                    />
                    <Button
                      id="move-button-single-file"
                      variant="ghost"
                      className="h-fit w-fit rounded-full p-1 hover:bg-hover-main hover:text-text-paragraph"
                      icon={<Move className="h-4 w-4 text-icon-main" />}
                      onClick={(e) => {
                        e.stopPropagation();
                        setVideoLink('');
                        setSingleFile({ fileId: _id });
                        setModalConfig({
                          modalOpen: true,
                          modalChildren: (
                            <MoveToFolderModal
                              fromFolder={foldered_by_user?.[0]?.folder_id!}
                              folderIdPath={folderIdPath}
                            />
                          ),
                          modalClass: 'w-[min(90%,40rem)] pt-4 px-6 pb-8',
                        });
                      }}
                    />

                    {!is_default && (
                      <DropdownSort
                        disabled={refetch}
                        icon={
                          <ThreeVerticalDots
                            className={cn(
                              'w-[1rem] rotate-90 text-icon-main text-inherit',
                            )}
                          />
                        }
                        sortChildren={<FileMenus {...props} />}
                        variant="ghost"
                        buttonClassName="border-none shadow-none focus-visible:ring-slate-950/0 bg-transparent p-1 rounded-full h-fit hover:bg-hover-main hover:text-text-paragraph"
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </>
  );
};

export default SingleFile;
