import { Injectable, OnModuleInit } from '@nestjs/common';
import Database from 'better-sqlite3';
import { User, UserRole } from '../entities/user.entity';
import type { UserRow, RefreshTokenRow } from './types';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private db: Database.Database;

  onModuleInit() {
    this.db = new Database('mini-crm.db');
    this.initializeTables();
  }

  private initializeTables() {
    // Users table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Accounts table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        owner_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        industry TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (owner_id) REFERENCES users (id)
      )
    `);

    // Leads table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        company TEXT,
        status TEXT DEFAULT 'new',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (owner_id) REFERENCES users (id)
      )
    `);

    // Activities table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS activities (
        id TEXT PRIMARY KEY,
        account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL REFERENCES users(id),
        type TEXT CHECK(type IN ('call','email','demo')),
        notes TEXT,
        next_follow_up DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Refresh tokens table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        token TEXT UNIQUE NOT NULL,
        user_id INTEGER NOT NULL,
        expires_at DATETIME NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
      )
    `);
  }

  getDatabase(): Database.Database {
    return this.db;
  }

  // User methods
  findUserByEmail(email: string): User | undefined {
    const stmt = this.db.prepare('SELECT * FROM users WHERE email = ?');
    const row = stmt.get(email) as UserRow | undefined;
    if (!row) return undefined;

    return {
      id: row.id,
      email: row.email,
      password: row.password,
      role: row.role as UserRole,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  findUserById(id: number): User | undefined {
    const stmt = this.db.prepare('SELECT * FROM users WHERE id = ?');
    const row = stmt.get(id) as UserRow | undefined;
    if (!row) return undefined;

    return {
      id: row.id,
      email: row.email,
      password: row.password,
      role: row.role as UserRole,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  createUser(
    email: string,
    hashedPassword: string,
    role: UserRole = UserRole.USER,
  ): User {
    const stmt = this.db.prepare(`
      INSERT INTO users (email, password, role) 
      VALUES (?, ?, ?)
    `);
    const result = stmt.run(email, hashedPassword, role);

    return this.findUserById(result.lastInsertRowid as number)!;
  }

  // Refresh token methods
  saveRefreshToken(token: string, userId: number, expiresAt: Date): void {
    const stmt = this.db.prepare(`
      INSERT INTO refresh_tokens (token, user_id, expires_at) 
      VALUES (?, ?, ?)
    `);
    stmt.run(token, userId, expiresAt.toISOString());
  }

  findRefreshToken(
    token: string,
  ): { userId: number; expiresAt: Date } | undefined {
    const stmt = this.db.prepare(
      'SELECT user_id, expires_at FROM refresh_tokens WHERE token = ?',
    );
    const row = stmt.get(token) as RefreshTokenRow | undefined;
    if (!row) return undefined;

    return {
      userId: row.user_id,
      expiresAt: new Date(row.expires_at),
    };
  }

  deleteRefreshToken(token: string): void {
    const stmt = this.db.prepare('DELETE FROM refresh_tokens WHERE token = ?');
    stmt.run(token);
  }

  deleteExpiredRefreshTokens(): void {
    const stmt = this.db.prepare(
      'DELETE FROM refresh_tokens WHERE expires_at < ?',
    );
    stmt.run(new Date().toISOString());
  }

  // Activity count method
  getActivityCountForAccount(accountId: string): number {
    const stmt = this.db.prepare('SELECT COUNT(*) as count FROM activities WHERE account_id = ?');
    const result = stmt.get(accountId) as { count: number };
    return result.count;
  }
}
