/*~~~~~~~~$ Error Interfaces $~~~~~~~~*/
export interface IApiError {
  message: string;
  status: number;
  isNetworkError: boolean;
  rawMessage?: string;
}

export interface IUserFriendlyError {
  title: string;
  description: string;
  hint?: string;
}
