import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { DatabaseService } from '../database/database.service';
import {
  User,
  UserRole,
  CreateUserDto,
  LoginDto,
  JwtPayload,
  AuthResponse,
} from '../entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private databaseService: DatabaseService,
    private jwtService: JwtService,
  ) {}

  async signup(createUserDto: CreateUserDto): Promise<AuthResponse> {
    const { email, password, role = UserRole.USER } = createUserDto;

    // Check if user already exists
    const existingUser = this.databaseService.findUserByEmail(email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = this.databaseService.createUser(email, hashedPassword, role);

    // Generate tokens
    const { accessToken, refreshToken } = await this.generateTokens(user);

    // Save refresh token
    const refreshTokenExpiry = new Date();
    refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7); // 7 days
    this.databaseService.saveRefreshToken(
      refreshToken,
      user.id,
      refreshTokenExpiry,
    );

    return {
      accessToken,
      refreshToken,
      user: this.excludePassword(user),
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const { email, password } = loginDto;

    // Find user
    const user = this.databaseService.findUserByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate tokens
    const { accessToken, refreshToken } = await this.generateTokens(user);

    // Save refresh token
    const refreshTokenExpiry = new Date();
    refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7); // 7 days
    this.databaseService.saveRefreshToken(
      refreshToken,
      user.id,
      refreshTokenExpiry,
    );

    return {
      accessToken,
      refreshToken,
      user: this.excludePassword(user),
    };
  }

  async refreshToken(
    refreshTokenString: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    // Clean up expired tokens
    this.databaseService.deleteExpiredRefreshTokens();

    // Find refresh token
    const tokenData = this.databaseService.findRefreshToken(refreshTokenString);
    if (!tokenData) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Check if token is expired
    if (new Date() > tokenData.expiresAt) {
      this.databaseService.deleteRefreshToken(refreshTokenString);
      throw new UnauthorizedException('Refresh token expired');
    }

    // Get user
    const user = this.databaseService.findUserById(tokenData.userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Generate new tokens
    const { accessToken, refreshToken } = await this.generateTokens(user);

    // Delete old refresh token and save new one
    this.databaseService.deleteRefreshToken(refreshTokenString);
    const refreshTokenExpiry = new Date();
    refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7); // 7 days
    this.databaseService.saveRefreshToken(
      refreshToken,
      user.id,
      refreshTokenExpiry,
    );

    return { accessToken, refreshToken };
  }

  async logout(refreshTokenString: string): Promise<void> {
    this.databaseService.deleteRefreshToken(refreshTokenString);
  }

  async validateUser(payload: JwtPayload): Promise<User | null> {
    const user = this.databaseService.findUserById(payload.sub);
    return user || null;
  }

  private async generateTokens(
    user: User,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });

    return { accessToken, refreshToken };
  }

  private excludePassword(user: User): Omit<User, 'password'> {
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}
