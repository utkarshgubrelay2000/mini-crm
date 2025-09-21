import { Controller, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import Tokens from 'csrf';

@Controller('csrf')
export class CsrfController {
  private tokens = new Tokens();

  @Get('token')
  getCsrfToken(@Req() req: Request, @Res() res: Response) {
    let secret = req.cookies._csrf_secret;
    
    if (!secret) {
      secret = this.tokens.secretSync();
      res.cookie('_csrf_secret', secret, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      });
    }

    const token = this.tokens.create(secret);
    
    res.json({ csrfToken: token });
  }
}