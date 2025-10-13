import { BEBOT } from '@/shared/endpoints/endpoints';

export interface IChatExtensionRequestPayload {
  chat_room_id: string;
  message: string;
  remaining_tokens: number;
}

export interface IChatExtensionStreamChunk {
  content: string;
}

export interface IChatExtensionFinalResponse {
  data: any[];
  message: string;
  success: boolean;
}

export const chatExtensionService = () => {
  const explainWithStreaming = async (
    payload: IChatExtensionRequestPayload,
    authToken: string,
    onChunk?: (content: string) => void,
  ): Promise<string> => {
    const response = await fetch(BEBOT.LLM.CHAT_EXTENSION, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${authToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body reader available');
    }

    const decoder = new TextDecoder();
    let fullResponse = '';
    let buffer = '';

    try {
      let streamFinished = false;
      while (!streamFinished) {
        // eslint-disable-next-line no-await-in-loop
        const { done, value } = await reader.read();

        if (done) {
          streamFinished = true;
          break;
        }

        // Decode the chunk and add to buffer
        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        // Split buffer by }{ pattern to handle concatenated JSON objects
        const jsonObjects = buffer.split('}{');

        // Keep the last part in buffer (might be incomplete)
        buffer = jsonObjects.pop() || '';

        // Process each complete JSON object
        for (let i = 0; i < jsonObjects.length; i += 1) {
          let jsonStr = jsonObjects[i];

          // Add back the braces that were split
          if (i === 0 && !jsonStr.startsWith('{')) {
            jsonStr = `{${jsonStr}`;
          }
          if (!jsonStr.endsWith('}')) {
            jsonStr += '}';
          }
          if (i > 0 && !jsonStr.startsWith('{')) {
            jsonStr = `{${jsonStr}`;
          }

          jsonStr = jsonStr.trim();
          if (!jsonStr) {
            // Skip empty strings
          } else {
            try {
              const parsed = JSON.parse(jsonStr) as
                | IChatExtensionStreamChunk
                | IChatExtensionFinalResponse;

              // Check if this is a content chunk
              if ('content' in parsed && typeof parsed.content === 'string') {
                const { content } = parsed;

                // Add all content, including empty strings (they might be meaningful)
                fullResponse += content;

                // Call the onChunk callback if provided, even for empty content
                if (onChunk) {
                  onChunk(content);
                }
              }
              // Check if this is the final response
              else if ('success' in parsed && parsed.success) {
                return fullResponse; // Return immediately when we get success
              }
            } catch (parseError) {
              // Handle parse errors silently or log them in development
              if (process.env.NODE_ENV === 'development') {
                // eslint-disable-next-line no-console
                console.warn(
                  'Failed to parse JSON object:',
                  jsonStr,
                  'Error:',
                  parseError,
                );
              }
            }
          }
        }
      }

      // Handle any remaining buffer content
      if (buffer.trim()) {
        // Try to complete the JSON if it's incomplete
        let finalJson = buffer.trim();
        if (!finalJson.startsWith('{')) {
          finalJson = `{${finalJson}`;
        }
        if (!finalJson.endsWith('}')) {
          finalJson += '}';
        }

        try {
          const parsed = JSON.parse(finalJson) as
            | IChatExtensionStreamChunk
            | IChatExtensionFinalResponse;

          if ('content' in parsed && typeof parsed.content === 'string') {
            fullResponse += parsed.content;
            if (onChunk) {
              onChunk(parsed.content);
            }
          }
        } catch (parseError) {
          // Handle parse errors silently or log them in development
          if (process.env.NODE_ENV === 'development') {
            // eslint-disable-next-line no-console
            console.warn('Failed to parse remaining buffer:', parseError);
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    // The response might be empty for the first chunk, so only throw error if truly no content
    if (fullResponse.length === 0) {
      throw new Error('No content received from streaming response');
    }

    return fullResponse;
  };

  return {
    explainWithStreaming,
  };
};
