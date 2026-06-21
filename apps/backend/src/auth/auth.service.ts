import {
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import type {
  AuthResponse,
  JwtPayload,
  LoginRequest,
  RegisterRequest,
} from '@chat-demo/shared-types';
import { PrismaService } from '../prisma/prisma.service';

const BCRYPT_COST = 10;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterRequest): Promise<AuthResponse> {
    const email = dto.email.toLowerCase().trim();

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const password = await bcrypt.hash(dto.password, BCRYPT_COST);
    const user = await this.prisma.user.create({
      data: { email, password, name: dto.name.trim() },
      select: { id: true, email: true, name: true },
    });

    this.logger.log(`New user registered: ${user.id}`);
    return this.buildAuthResponse(user);
  }

  async login(dto: LoginRequest): Promise<AuthResponse> {
    const email = dto.email.toLowerCase().trim();

    const user = await this.prisma.user.findUnique({ where: { email } });
    // Generic message — no account enumeration.
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Email atau password salah');
    }

    return this.buildAuthResponse({
      id: user.id,
      email: user.email,
      name: user.name,
    });
  }

  private buildAuthResponse(user: {
    id: string;
    email: string;
    name: string;
  }): AuthResponse {
    const payload: JwtPayload = { sub: user.id, email: user.email };
    const accessToken = this.jwt.sign(payload);
    return { accessToken, user };
  }
}
