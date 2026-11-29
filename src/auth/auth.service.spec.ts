import { Test, TestingModule } from '@nestjs/testing';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [ConfigModule.forRoot({ isGlobal: true }), JwtModule.register({ secret: 'test-secret', signOptions: { expiresIn: '60s' } })],
      providers: [AuthService],
    }).compile();
    service = module.get<AuthService>(AuthService);
  });

  it('logs in with correct demo credentials and returns a JWT', () => {
    const result = service.login('admin', 'admin123');
    expect(result.access_token).toBeTruthy();
    expect(result.user.role).toBe('admin');
  });

  it('rejects wrong credentials', () => {
    expect(() => service.login('admin', 'nope')).toThrow(UnauthorizedException);
  });
});
