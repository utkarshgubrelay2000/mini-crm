export interface Account {
  id: string;
  ownerId: number;
  name: string;
  industry?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AccountWithActivityCount extends Account {
  activityCount: number;
}

export interface CreateAccountDto {
  name: string;
  industry?: string;
}

export interface UpdateAccountDto {
  name?: string;
  industry?: string;
}
