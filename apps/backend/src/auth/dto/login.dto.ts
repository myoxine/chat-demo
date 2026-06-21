import { IsEmail, IsString, Length } from 'class-validator';
import type { LoginRequest } from '@chat-demo/shared-types';

export class LoginDto implements LoginRequest {
  @IsEmail({}, { message: 'Email tidak valid' })
  email!: string;

  @IsString()
  @Length(6, 128, { message: 'Password minimal 6 karakter' })
  password!: string;
}
