import { Injectable, NestMiddleware, ForbiddenException } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import Tokens from 'csrf';

@Injectable()
export class CsrfMiddleware implements NestMiddleware {
  private tokens = new Tokens();

  use(req: Request, res: Response, next: NextFunction) {
    // Skip CSRF for GET requests and API requests that don't modify data
    if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
      return next();
    }

    // Skip CSRF for WebSocket upgrade requests
    if (req.headers.upgrade === 'websocket') {
      return next();
    }

    // Generate CSRF token if not present in session
    if (!req.cookies._csrf_secret) {
      const secret = this.tokens.secretSync();
      res.cookie('_csrf_secret', secret, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      });
      req.cookies._csrf_secret = secret;
    }

    // For state-changing requests, verify CSRF token
    const secret = req.cookies._csrf_secret;
    const token = req.headers['x-csrf-token'] as string || req.body._csrf;

    if (!token) {
      throw new ForbiddenException('Invalid CSRF token');
    }

    if (!this.tokens.verify(secret, token)) {
      throw new ForbiddenException('Invalid CSRF token');
    }

    next();
  }
}