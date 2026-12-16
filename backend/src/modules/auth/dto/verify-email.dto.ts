import { IsString, IsNotEmpty, Matches } from 'class-validator';

export class VerifyEmailDto {
  @IsString()
  @IsNotEmpty()
  // Accept existing 64-character links issued before email codes were introduced.
  @Matches(/^(?:\d{10}|[a-f0-9]{64})$/)
  token: string;
}
