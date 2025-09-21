export enum LeadStatus {
  NEW = 'new',
  CONTACTED = 'contacted',
  QUALIFIED = 'qualified',
  CONVERTED = 'converted',
  LOST = 'lost',
}


export interface Lead {
  id: number;
  ownerId: number;
  name: string;
  company?: string;
  status: LeadStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateLeadDto {
  name: string;
  company?: string;
  status?: LeadStatus;
}

export interface UpdateLeadDto {
  name?: string;
  company?: string;
  status?: LeadStatus;
}
