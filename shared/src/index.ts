
//export * from './users'

export * from './response.schema.js'
export * from './error.schema.js'
export * from './notifications/index.js'


export type PaginationParams = {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  errorCode?: string;
  details?: Record<string, any>;
};

export type ApiSuccessResponse<T> = {
  success: true;
  data: T;
  message?: string;
};

export type ApiErrorResponse = {
  success: false;
  error: string;
  errorCode?: string;
  details?: Record<string, any>;
};

