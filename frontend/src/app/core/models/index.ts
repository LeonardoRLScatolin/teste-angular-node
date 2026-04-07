export type Role = 'admin' | 'gerente' | 'user';
export type UserStatus = 'pending' | 'active';

export interface AuthResponse {
  id: string;
  name: string;
  email: string;
  role: Role;
  token: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone: string;
  street: string;
  number: string;
  complement?: string;
  city: string;
}

export interface UserModel {
  id: string;
  name: string;
  email: string;
  phone: string;
  street: string;
  number: string;
  complement?: string;
  city: string;
  role: Role;
  status: UserStatus;
  managerId?: string;
  createdAt: string;
}

export interface Paginated<T> {
  rows: T[];
  count: number;
}

export interface AssignableUser {
  id: string;
  name: string;
}

export interface Activity {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  createdAt: string;
  userId: string;
  User?: AssignableUser;
}
