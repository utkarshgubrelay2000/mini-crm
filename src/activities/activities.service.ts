import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { UpdatesGateway, ActivityUpdatePayload } from '../websockets/updates.gateway';
import type { Activity } from '../entities/activity.entity';
import type { CreateActivityDto, UpdateActivityDto } from '../dto/activity.dto';
import { ActivityType } from '../entities/activity.entity';
import type { ActivityRow } from '../database/types';

@Injectable()
export class ActivitiesService {
  constructor(
    private databaseService: DatabaseService,
    private updatesGateway: UpdatesGateway,
  ) {}

  private generateActivityId(): string {
    return 'act_' + Date.now() + '_' + Math.random().toString(36).substring(2, 11);
  }

  create(createActivityDto: CreateActivityDto, userId: string): Activity {
    const db = this.databaseService.getDatabase();
    const activityId = this.generateActivityId();
    
    const stmt = db.prepare(`
      INSERT INTO activities (id, account_id, user_id, type, notes, next_follow_up)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      activityId,
      createActivityDto.accountId,
      userId,
      createActivityDto.type || null,
      createActivityDto.notes || null,
      createActivityDto.nextFollowUp
        ? new Date(createActivityDto.nextFollowUp).toISOString()
        : null,
    );

    const activity = this.findOne(activityId);
    
    // Broadcast activity creation
    this.broadcastActivityUpdate('activity_created', activity);
    
    return activity;
  }

  findAll(): Activity[] {
    const db = this.databaseService.getDatabase();
    const stmt = db.prepare(
      'SELECT * FROM activities ORDER BY created_at DESC',
    );
    const rows = stmt.all() as ActivityRow[];

    return rows.map(this.mapRowToActivity);
  }

  findOne(id: string): Activity {
    const db = this.databaseService.getDatabase();
    const stmt = db.prepare('SELECT * FROM activities WHERE id = ?');
    const row = stmt.get(id) as ActivityRow | undefined;

    if (!row) {
      throw new NotFoundException(`Activity with ID ${id} not found`);
    }

    return this.mapRowToActivity(row);
  }

  update(id: string, updateActivityDto: UpdateActivityDto): Activity {
    const existing = this.findOne(id); // Check if exists

    const db = this.databaseService.getDatabase();
    const updateFields: string[] = [];
    const values: any[] = [];

    if (updateActivityDto.type !== undefined) {
      updateFields.push('type = ?');
      values.push(updateActivityDto.type);
    }
    if (updateActivityDto.notes !== undefined) {
      updateFields.push('notes = ?');
      values.push(updateActivityDto.notes);
    }
    if (updateActivityDto.nextFollowUp !== undefined) {
      updateFields.push('next_follow_up = ?');
      values.push(
        updateActivityDto.nextFollowUp
          ? new Date(updateActivityDto.nextFollowUp).toISOString()
          : null,
      );
    }

    if (updateFields.length === 0) {
      return existing;
    }

    values.push(id);

    const stmt = db.prepare(
      `UPDATE activities SET ${updateFields.join(', ')} WHERE id = ?`,
    );
    stmt.run(...values);

    const activity = this.findOne(id);
    
    // Broadcast activity update
    this.broadcastActivityUpdate('activity_updated', activity);
    
    return activity;
  }

  remove(id: string): void {
    this.findOne(id); // Check if exists

    const db = this.databaseService.getDatabase();
    const stmt = db.prepare('DELETE FROM activities WHERE id = ?');
    stmt.run(id);
    
    // Broadcast activity deletion
    this.broadcastActivityUpdate('activity_deleted', { id } as Activity);
  }

  // Account-specific activity methods
  findByAccountId(accountId: string): Activity[] {
    const db = this.databaseService.getDatabase();
    const stmt = db.prepare('SELECT * FROM activities WHERE account_id = ? ORDER BY created_at DESC');
    const rows = stmt.all(accountId) as ActivityRow[];

    return rows.map(this.mapRowToActivity.bind(this));
  }

  findOneByAccount(accountId: string, activityId: string): Activity {
    const db = this.databaseService.getDatabase();
    const stmt = db.prepare('SELECT * FROM activities WHERE id = ? AND account_id = ?');
    const row = stmt.get(activityId, accountId) as ActivityRow | undefined;

    if (!row) {
      throw new NotFoundException(`Activity with ID ${activityId} not found for account ${accountId}`);
    }

    return this.mapRowToActivity(row);
  }

  updateByAccount(accountId: string, activityId: string, updateActivityDto: UpdateActivityDto): Activity {
    // First verify the activity belongs to the account
    this.findOneByAccount(accountId, activityId);
    
    // Then update it
    return this.update(activityId, updateActivityDto);
  }

  removeByAccount(accountId: string, activityId: string): void {
    // First verify the activity belongs to the account
    this.findOneByAccount(accountId, activityId);
    
    // Then remove it
    this.remove(activityId);
  }

  private mapRowToActivity(row: ActivityRow): Activity {
    return {
      id: row.id,
      accountId: row.account_id,
      userId: row.user_id,
      type: row.type as ActivityType | undefined,
      notes: row.notes ?? undefined,
      nextFollowUp: row.next_follow_up ? new Date(row.next_follow_up) : undefined,
      createdAt: new Date(row.created_at),
    };
  }

  private broadcastActivityUpdate(type: ActivityUpdatePayload['type'], activity: Activity): void {
    const payload: ActivityUpdatePayload = {
      type,
      activity,
      accountId: activity.accountId,
      leadId: undefined, // No longer supported in new schema
      timestamp: new Date().toISOString(),
    };

    this.updatesGateway.broadcastActivityUpdate(payload);

    // Also broadcast to specific rooms if relevant
    if (activity.accountId) {
      this.updatesGateway.broadcastToAccount(activity.accountId, payload);
    }
  }
}
