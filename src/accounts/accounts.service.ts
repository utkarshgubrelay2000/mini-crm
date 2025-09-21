import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import type {
  Account,
  AccountWithActivityCount,
  CreateAccountDto,
  UpdateAccountDto,
} from '../entities/account.entity';
import type { AccountRow } from '../database/types';

@Injectable()
export class AccountsService {
  constructor(private databaseService: DatabaseService) {}

  private generateAccountId(): string {
    return 'acc_' + Date.now() + '_' + Math.random().toString(36).substring(2, 11);
  }

  create(createAccountDto: CreateAccountDto, ownerId: number): AccountWithActivityCount {
    const db = this.databaseService.getDatabase();
    const accountId = this.generateAccountId();
    
    const stmt = db.prepare(`
      INSERT INTO accounts (id, owner_id, name, industry)
      VALUES (?, ?, ?, ?)
    `);

    stmt.run(
      accountId,
      ownerId,
      createAccountDto.name,
      createAccountDto.industry || null,
    );

    return this.findOne(accountId);
  }

  findAll(): AccountWithActivityCount[] {
    const db = this.databaseService.getDatabase();
    const stmt = db.prepare('SELECT * FROM accounts ORDER BY created_at DESC');
    const rows = stmt.all() as AccountRow[];

    return rows.map(row => this.mapRowToAccountWithActivityCount(row));
  }

  findOne(id: string): AccountWithActivityCount {
    const db = this.databaseService.getDatabase();
    const stmt = db.prepare('SELECT * FROM accounts WHERE id = ?');
    const row = stmt.get(id) as AccountRow | undefined;

    if (!row) {
      throw new NotFoundException(`Account with ID ${id} not found`);
    }

    return this.mapRowToAccountWithActivityCount(row);
  }

  update(id: string, updateAccountDto: UpdateAccountDto): AccountWithActivityCount {
    const existing = this.findOne(id); // Check if exists

    const db = this.databaseService.getDatabase();
    const updateFields: string[] = [];
    const values: any[] = [];

    if (updateAccountDto.name !== undefined) {
      updateFields.push('name = ?');
      values.push(updateAccountDto.name);
    }
    if (updateAccountDto.industry !== undefined) {
      updateFields.push('industry = ?');
      values.push(updateAccountDto.industry);
    }

    if (updateFields.length === 0) {
      return existing;
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const stmt = db.prepare(
      `UPDATE accounts SET ${updateFields.join(', ')} WHERE id = ?`,
    );
    stmt.run(...values);

    return this.findOne(id);
  }

  remove(id: string): void {
    this.findOne(id); // Check if exists

    const db = this.databaseService.getDatabase();
    const stmt = db.prepare('DELETE FROM accounts WHERE id = ?');
    stmt.run(id);
  }

  private mapRowToAccount(row: AccountRow): Account {
    return {
      id: row.id,
      ownerId: row.owner_id,
      name: row.name,
      industry: row.industry ?? undefined,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  private mapRowToAccountWithActivityCount(row: AccountRow): AccountWithActivityCount {
    const account = this.mapRowToAccount(row);
    const activityCount = this.databaseService.getActivityCountForAccount(row.id);
    return {
      ...account,
      activityCount,
    };
  }
}
