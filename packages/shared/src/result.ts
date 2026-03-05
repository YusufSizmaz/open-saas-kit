export type Result<T, E = AppError> = { success: true; data: T } | { success: false; error: E };

export function ok<T>(data: T): Result<T, never> {
  return { success: true, data };
}

export function err<E>(error: E): Result<never, E> {
  return { success: false, error };
}

export interface AppError {
  readonly code: string;
  readonly message: string;
  readonly details?: unknown;
}
