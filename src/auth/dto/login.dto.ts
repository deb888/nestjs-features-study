import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

// DTO + validation: the shape of a login request, validated by ValidationPipe.
export class LoginDto {
  @ApiProperty({ example: 'admin' })
  @IsString()
  username: string;

  @ApiProperty({ example: 'admin123' })
  @IsString()
  @MinLength(4)
  password: string;
}
