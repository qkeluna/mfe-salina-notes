import { CONFIG } from '@/config/config';

export const AUTH = {
  CAPTCHA: `${CONFIG.API_URL}/auth/captcha`,
  LOGIN: `${CONFIG.API_URL}/auth/v1/auth/login`,
  REGISTER: `${CONFIG.API_URL}/auth/v1/user/register`,
  VERIFY: `${CONFIG.API_URL}/auth/verify`,
  FORGOT_PASSWORD: `${CONFIG.API_URL}/auth/forgot_password`,
  CHANGE_PASSWORD: `${CONFIG.API_URL}/auth/change_password`,
  LOGOUT: `${CONFIG.API_URL}/auth/logout`,
  UPDATE: `${CONFIG.API_URL}/user/update`,
  RESEND: `${CONFIG.API_URL}/auth/resend_verification`,
  NEW_TOKEN: `${CONFIG.API_URL}/auth/v1/auth/new_tokens`,
};

export const GOOGLE = {
  USER_INFO: import.meta.env.VITE_APP_GOOGLE_USERINFO_API,
};

export const BUBOY = {
  FILES: {
    UPLOAD_URL: `${CONFIG.BUBOY_API_URL}/file/upload_url`,
    COMPLETE_UPLOAD: `${CONFIG.BUBOY_API_URL}/file/complete_upload`,
    PRESIGNED_URL: `${CONFIG.BUBOY_API_URL}/file/get_file_presigned_url`,
    ABORT_UPLOAD: `${CONFIG.BUBOY_API_URL}/file/abort_upload`,
  },
};

export const BEBOT = {
  UPLOAD: {
    CREATE: `${CONFIG.BEBOT_API_URL_V2}/upload/create`,
    DELETE: `${CONFIG.BEBOT_API_URL_V2}/upload/delete`,
    FILES: `${CONFIG.BEBOT_API_URL_V2}/upload/files`,
    PROGRESS: (fileId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/upload/progress_bar/${fileId}`,
    UPDATE: `${CONFIG.BEBOT_API_URL_V2}/upload/update`,
    GET_URL: `${CONFIG.BEBOT_API_URL_V2}/upload/url`,
    PROCESS_REFERENCE: `${CONFIG.BEBOT_API_URL}/queue/process_reference`,
    UPDATE_REFERENCE: `${CONFIG.BEBOT_API_URL}/queue/update_reference`,
    PROGRESS_REFERENCE: `${CONFIG.BEBOT_API_URL}/queue/progress`,
    VIDEO_FILES: `${CONFIG.BEBOT_API_URL_V2}/upload/transcription/create`,
  },

  GET: {
    FILES: `${CONFIG.BEBOT_API_URL_V2}/upload/files`,
  },

  CHATROOM: {
    CREATE: `${CONFIG.BEBOT_API_URL_V2}/chatroom/create`,
    UPDATE: `${CONFIG.BEBOT_API_URL_V2}/chatroom/update`,
    DELETE: (fileId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/chatroom/delete/${fileId}`,
    ROOMS: `${CONFIG.BEBOT_API_URL_V2}/chatroom/rooms`,
    AUTO_GENERATE: `${CONFIG.BEBOT_API_URL_V2}/chatroom/auto-generate-title`,
    ADD_REFERENCE: `${CONFIG.BEBOT_API_URL_V2}/chatroom/add_reference`,
  },
  CHAT: {
    HISTORY: `${CONFIG.BEBOT_API_URL}/chat/history`,
    DELETE: `${CONFIG.BEBOT_API_URL}/chat/delete`,
    UPDATE: `${CONFIG.BEBOT_API_URL}/chat/update`,
    SHARE: {
      CREATE: `${CONFIG.BEBOT_API_URL}/share/create`,
      HISTORY: `${CONFIG.BEBOT_API_URL}/share/history`,
      CONTINUE: `${CONFIG.BEBOT_API_URL}/share/continue`,
    },
    FEEDBACK: `${CONFIG.BEBOT_API_URL}/chat/feedback`,
    SELECT_AGENT: `${CONFIG.BEBOT_API_URL}/chat/select_agent`,
  },
  LLM: {
    QUERY: `${CONFIG.BEBOT_LLM_API_URL}/input/query`,
    UNIFIED_QUERY: `${CONFIG.BEBOT_LLM_API_URL}/input/unified/query`,
    AI_SEARCH: `${CONFIG.BEBOT_LLM_API_URL}/input/unified/search-query`,
    ON_DEMAND: `${CONFIG.BEBOT_LLM_API_URL}/input/unified/on-demand-search-query`,
    MAKE_WITH_AI: `${CONFIG.BEBOT_LLM_API_URL}/agents/make-with-ai`,
    CHAT_BOT: `${CONFIG.BEBOT_LLM_API_URL}/agents/chatbot`,
    CHAT_BOT_SUMMARY: `${CONFIG.BEBOT_LLM_API_URL}/agents/chatbot/summary`,
    CHAT_EXTENSION: `${CONFIG.BEBOT_LLM_API_URL}/v1/extension/chat`,
  },
  UTILS: {
    SUGGESTED_REPLIES: `${CONFIG.BEBOT_LLM_API_URL}/utils/suggest-reply`,
    CONTEXT_CLEARED: `${CONFIG.BEBOT_LLM_API_URL}/utils/clear-context`,
    MODEL: '/model',
    CHAPTERS: `${CONFIG.BEBOT_LLM_API_URL}/utils/chapterization`,
  },
  FOLDER: {
    FOLDER: `${CONFIG.BEBOT_API_URL_V2}/folder/`,
    CREATE: `${CONFIG.BEBOT_API_URL_V2}/folder/create`,
    UPDATE: `${CONFIG.BEBOT_API_URL_V2}/folder/update`,
    DELETE: (folderId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/folder/delete/${folderId}`,
  },
  GOOGLE: {
    CALENDAR_OAUTH_SCREEN: `${CONFIG.BEBOT_API_URL}/google_calendar_oauth/url`,
    CALENDAR_LINK_ACCOUNT: `${CONFIG.BEBOT_API_URL}/google_calendar_oauth/link_account`,
    EMAIL: `${CONFIG.BEBOT_API_URL}/email/url`,
    EMAIL_LINK_ACCOUNT: `${CONFIG.BEBOT_API_URL}/email/link_account`,
    UNLINK_CALENDAR: `${CONFIG.BEBOT_API_URL}/google_calendar_oauth/unlink_account`,
    UNLINK_EMAIL: `${CONFIG.BEBOT_API_URL}/email/unlink_account`,
  },
  DOCUMENT: {
    CREATE_TRANSLATION: `${CONFIG.BEBOT_API_URL}/document/translate/create`,
    EDIT_TRANSLATION: `${CONFIG.BEBOT_API_URL}/document/translate/edit`,
    PAGINATED_TRANSLATED: `${CONFIG.BEBOT_API_URL}/document/paginated-translated`,
    ORIGINAL_MARKDOWN: {
      ORIGINAL_DOCUMENT: `${CONFIG.BEBOT_API_URL}/document/original_md`,
      ORIGINAL_DOCUMENT_PAGINATED: `${CONFIG.BEBOT_API_URL_V2}/document-translate/document/translate/paginated-original`,
      UPDATE_DOCUMENT: `${CONFIG.BEBOT_API_URL_V2}/document-translate/document/update`,
    },
  },
};

export const SALINA = {
  GET_USER_DETAILS: `${CONFIG.API_URL}/user/me`,

  GET_LINK_METADATA: `${CONFIG.API_URL}/api-services/youtube/extract_info`,
  ON_DEMAND_TRANSLATE: `${CONFIG.API_URL}/api-services/translate`,

  ONBOARDING: {
    POST_DETAILES: `${CONFIG.API_URL}/user/onboarding`,
  },
  NOTES: {
    GET_NOTES: `${CONFIG.BEBOT_API_URL_V2}/note/notes`,
    CREATE_NOTE: `${CONFIG.BEBOT_API_URL_V2}/note/create`,
    UPDATE_NOTE: `${CONFIG.BEBOT_API_URL_V2}/note/update`,
    DELETE_NOTE: (noteId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/note/delete/${noteId}`,
    EXPLAIN: `${CONFIG.BEBOT_LLM_API_URL}/utils/note-explain`,
  },

  WEBSOCKET: {
    DL_PROGRESS: `${CONFIG.WS_URL}/socket/download_progress/`,
    DL_STATUS: `${CONFIG.WS_URL}/socket/download_status/`,
    DL_ACTION: `${CONFIG.WS_URL}/socket/download_action/`,
    LLM_UNIFIED: `${CONFIG.API_URL}/test/unified/query`,
  },
  CHAT: {
    CREATE_VIDEO_CHAT: `${CONFIG.BEBOT_API_URL}/transcription/create`,
    CREATE_CHAT_ROOM: `${CONFIG.BEBOT_API_URL}/transcription/chatroom`,
    LLM_CHAT: `${CONFIG.BEBOT_LLM_API_URL}/input/salina/query`,
    LLM_SUGGESTED: `${CONFIG.BEBOT_LLM_API_URL}/utils/suggest-reply`,
    CHAT_HISTORY: `${CONFIG.BEBOT_API_URL}/transcription/chat_history`,
    TRANSCRIPTION_CHAT: `${CONFIG.BEBOT_API_URL}/transcription`,
    GET_CHAT_ROOM: `${CONFIG.BEBOT_API_URL}/chatroom/rooms`,
    CHAT_FEEDBACK: `${CONFIG.BEBOT_API_URL}/chat/feedback`,
    CHAT_SHARE: '/share/create',
    CHAT_DELETE: `${CONFIG.BEBOT_API_URL}/chat/delete`,
  },

  NEW_WORKFLOW: {
    GET_JSON_WAVEFORM: `${CONFIG.API_URL}/api-services/waveform/json`,
    WS_PROGRESSIVE_RESPONSE: `${CONFIG.API_URL}/ws`,
    SIEVE: `${CONFIG.API_URL}/sieve/job/push`,
    GENERATE_SUMMARY: `${CONFIG.BEBOT_LLM_API_URL}/utils/summarization`,
  },
};

export const NEW_WORKFLOW = {
  push: `${CONFIG.SALINA_API_URL_V1}/sieve/job/push`,
  ABORT_UPLOAD: `${CONFIG.API_URL}/sieve/job/abort`,
};
