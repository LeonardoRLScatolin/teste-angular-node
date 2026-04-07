declare module 'express-serve-static-core' {
  interface Request {
    userId?: string;
    userRole?: Role;
  }
}

export type Role = 'admin' | 'gerente' | 'user';
export type UserStatus = 'pending' | 'active';

export interface RegisterDTO {
  name: string;
  email: string;
  password: string;
  phone: string;
  street: string;
  number: string;
  complement?: string;
  city: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface ApproveDTO {
  role: 'gerente' | 'user';
}

export interface ActivityDTO {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
}
