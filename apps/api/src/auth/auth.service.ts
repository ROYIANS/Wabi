import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { UserProfile } from '@wabi/shared';

const BCRYPT_ROUNDS = 12;
const REFRESH_TOKEN_ROUNDS = 10;
const MAX_REFRESH_TOKENS = 5;
const REFRESH_TOKEN_TTL_DAYS = 30;

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse extends AuthTokens {
  user: UserProfile;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const user = await this.usersService.create(dto.email, passwordHash, dto.name);

    this.logger.log(`User registered: userId=${user.id}`);

    const tokens = await this.generateTokens(user.id, user.email);
    return { ...tokens, user: this.toProfile(user) };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.validateUser(dto.email, dto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    this.logger.log(`User login: userId=${user.id}`);

    const tokens = await this.generateTokens(user.id, user.email);
    return { ...tokens, user: this.toProfile(user) };
  }

  async refresh(dto: RefreshDto): Promise<AuthTokens> {
    // Find all non-expired refresh tokens for comparison
    const now = new Date();
    const candidates = await this.prisma.refreshToken.findMany({
      where: { expiresAt: { gt: now } },
    });

    let matched: (typeof candidates)[number] | null = null;
    for (const candidate of candidates) {
      const isMatch = await bcrypt.compare(dto.refreshToken, candidate.token);
      if (isMatch) {
        matched = candidate;
        break;
      }
    }

    if (!matched) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    // Delete the used token (rotation)
    await this.prisma.refreshToken.delete({ where: { id: matched.id } });

    const user = await this.usersService.findById(matched.userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    this.logger.log(`Token refresh: userId=${user.id}`);

    return this.generateTokens(user.id, user.email);
  }

  async logout(userId: string, refreshToken: string): Promise<void> {
    const now = new Date();
    const candidates = await this.prisma.refreshToken.findMany({
      where: { userId, expiresAt: { gt: now } },
    });

    for (const candidate of candidates) {
      const isMatch = await bcrypt.compare(refreshToken, candidate.token);
      if (isMatch) {
        await this.prisma.refreshToken.delete({ where: { id: candidate.id } });
        break;
      }
    }

    this.logger.log(`User logout: userId=${userId}`);
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      // Run bcrypt anyway to prevent timing attacks
      await bcrypt.compare(password, '$2b$12$invalidhashpadding00000000000000000000000000000000000');
      return null;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return null;
    }

    return user;
  }

  private async generateTokens(userId: string, email: string): Promise<AuthTokens> {
    const secret = this.configService.get<string>('JWT_SECRET');
    const accessToken = this.jwtService.sign(
      { sub: userId, email },
      { secret, expiresIn: '15m' },
    );

    const rawRefreshToken = crypto.randomUUID();
    const hashedToken = await bcrypt.hash(rawRefreshToken, REFRESH_TOKEN_ROUNDS);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_TTL_DAYS);

    await this.prisma.refreshToken.create({
      data: { token: hashedToken, userId, expiresAt },
    });

    // Enforce max 5 refresh tokens per user — delete oldest if exceeded
    const allTokens = await this.prisma.refreshToken.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });

    if (allTokens.length > MAX_REFRESH_TOKENS) {
      const toDelete = allTokens.slice(0, allTokens.length - MAX_REFRESH_TOKENS);
      await this.prisma.refreshToken.deleteMany({
        where: { id: { in: toDelete.map((t) => t.id) } },
      });
    }

    return { accessToken, refreshToken: rawRefreshToken };
  }

  async getMe(userId: string): Promise<UserProfile> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return this.toProfile(user);
  }

  private toProfile(user: User): UserProfile {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
    };
  }
}
