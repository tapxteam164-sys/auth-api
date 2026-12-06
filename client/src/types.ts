export interface User {
  id: number;
  fullName: string;
  email: string;
  dateOfBirth: string | null;
  school: string | null;
  occupation: string | null;
  income: number | null;
  createdAt: string;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  dateOfBirth?: string;
  school?: string;
  occupation?: string;
  income?: number;
}

export type FieldErrors = Record<string, string>;
