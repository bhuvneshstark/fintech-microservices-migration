export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
  MANAGER = 'MANAGER',
}

export enum AccountStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
}

export interface IUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: AccountStatus;
  avatarUrl?: string;
  phoneNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserProfile extends IUser {
  bio?: string;
  dateOfBirth?: Date;
  address?: IAddress;
}

export interface IAddress {
  id?: string;
  userId: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault?: boolean;
}

export interface ICreateUserRequest {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  role?: UserRole;
  phoneNumber?: string;
}

export interface IUpdateUserRequest {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  avatarUrl?: string;
  bio?: string;
  dateOfBirth?: Date;
}

export interface IUserDataResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: AccountStatus;
  avatarUrl?: string;
  phoneNumber?: string;
  createdAt: Date;
  updatedAt: Date;
}
