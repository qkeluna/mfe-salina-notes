import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';

const { POST } = useAxios();

export interface IExplainNoteRequestPayload {
  text: string;
  note_id?: string;
  context?: string;
}

export interface IExplainNoteResponsePayload {
  data: {
    explanation: string;
    query_id?: string;
  };
  status: number;
  message: string;
}

export const explainNoteService = () => {
  const explainText = async (
    payload: IExplainNoteRequestPayload,
  ): Promise<IExplainNoteResponsePayload> => {
    const response = await POST<IExplainNoteResponsePayload>({
      url: SALINA.NOTES.EXPLAIN,
      data: payload,
    });

    return response.data;
  };

  return {
    explainText,
  };
};
