import { IsEmail, IsString, Length, Matches } from 'class-validator';
import type { RegisterRequest } from '@chat-demo/shared-types';

export class RegisterDto implements RegisterRequest {
  @IsEmail({}, { message: 'Email tidak valid' })
  email!: string;

  @IsString()
  @Length(6, 128, { message: 'Password minimal 6 karakter' })
  password!: string;

  @IsString()
  @Length(1, 64, { message: 'Nama wajib diisi' })
  @Matches(/^[\p{L}\p{N} ._-]+$/u, {
    message: 'Nama hanya boleh berisi huruf, angka, spasi, dan . _ -',
  })
  name!: string;
}
