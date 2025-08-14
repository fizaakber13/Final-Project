export interface ApiResponse<T> {
  message: string;
  result: T;
}

export interface ApiResponseNullable<T> {
  message: string;
  result: T | null;
}