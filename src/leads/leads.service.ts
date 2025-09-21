import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import type {
  Lead,
  CreateLeadDto,
  UpdateLeadDto,
} from '../entities/lead.entity';
import { LeadStatus } from '../entities/lead.entity';
import type { LeadRow } from '../database/types';

@Injectable()
export class LeadsService {
  constructor(private databaseService: DatabaseService) {}

  create(createLeadDto: CreateLeadDto, ownerId: number): Lead {
    const db = this.databaseService.getDatabase();
    const stmt = db.prepare(`
      INSERT INTO leads (owner_id, name, company, status)
      VALUES (?, ?, ?, ?)
    `);

    const result = stmt.run(
      ownerId,
      createLeadDto.name,
      createLeadDto.company || null,
      createLeadDto.status || LeadStatus.NEW,
    );

    return this.findOne(result.lastInsertRowid as number);
  }

  findAll(): Lead[] {
    const db = this.databaseService.getDatabase();
    const stmt = db.prepare('SELECT * FROM leads ORDER BY created_at DESC');
    const rows = stmt.all() as LeadRow[];

    return rows.map(this.mapRowToLead);
  }

  findOne(id: number): Lead {
    const db = this.databaseService.getDatabase();
    const stmt = db.prepare('SELECT * FROM leads WHERE id = ?');
    const row = stmt.get(id) as LeadRow | undefined;

    if (!row) {
      throw new NotFoundException(`Lead with ID ${id} not found`);
    }

    return this.mapRowToLead(row);
  }

  update(id: number, updateLeadDto: UpdateLeadDto): Lead {
    const existing = this.findOne(id); // Check if exists

    const db = this.databaseService.getDatabase();
    const updateFields: string[] = [];
    const values: any[] = [];

    if (updateLeadDto.name !== undefined) {
      updateFields.push('name = ?');
      values.push(updateLeadDto.name);
    }
    if (updateLeadDto.company !== undefined) {
      updateFields.push('company = ?');
      values.push(updateLeadDto.company);
    }
    if (updateLeadDto.status !== undefined) {
      updateFields.push('status = ?');
      values.push(updateLeadDto.status);
    }

    if (updateFields.length === 0) {
      return existing;
    }

    updateFields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const stmt = db.prepare(
      `UPDATE leads SET ${updateFields.join(', ')} WHERE id = ?`,
    );
    stmt.run(...values);

    return this.findOne(id);
  }

  remove(id: number): void {
    const existing = this.findOne(id); // Check if exists

    const db = this.databaseService.getDatabase();
    const stmt = db.prepare('DELETE FROM leads WHERE id = ?');
    stmt.run(id);
  }

  private mapRowToLead(row: LeadRow): Lead {
    return {
      id: row.id,
      ownerId: row.owner_id,
      name: row.name,
      company: row.company ?? undefined,
      status: row.status as LeadStatus,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }
}
