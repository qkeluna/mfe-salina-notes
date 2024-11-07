import { useAxios } from '@/hooks/useAxios';

const { GET } = useAxios();

export const agentFolderService = () => {
  /*const getFoldersDao = async (payload?: IAgentFolderRequestPayload) => {
    const transformedPayload =
      transformPayload<IAgentFolderRequestPayload>(payload);

    const response = await GET<IAgentFolderResponsePayload>({
      url: BUBOY.AGENTS.ALL_FOLDERS,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const getFolders = (
    payload?: IAgentFolderRequestPayload,
    enabled?: boolean,
  ) => {
    return useQuery<IAgentFolderResponsePayload, Error>(
      ['folders_all', payload],
      () => getFoldersDao(payload),
      {
        enabled,
        // TO NOT REFETCH THE API CALL ON FOCUS OUT
        staleTime: Infinity,
      },
    );
  };

  return {
    getFolders,
  }; */
};
