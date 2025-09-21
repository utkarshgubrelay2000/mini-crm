export enum ActivityType {
  CALL = 'call',
  EMAIL = 'email',
  DEMO = 'demo',
}


export interface Activity {
  id: string;
  accountId: string;
  userId: string;
  type?: ActivityType;
  notes?: string;
  nextFollowUp?: Date;
  createdAt: Date;
}

export interface CreateActivityDto {
  accountId: string;
  type?: ActivityType;
  notes?: string;
  nextFollowUp?: Date;
}

export interface UpdateActivityDto {
  type?: ActivityType;
  notes?: string;
  nextFollowUp?: Date;
}
