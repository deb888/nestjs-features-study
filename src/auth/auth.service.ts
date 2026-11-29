import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

// Demo users only — never hardcode passwords in a real app; use a DB + bcrypt.
const USERS = [
  { id: 1, username: 'admin', password: 'admin123', role: 'admin' },
  { id: 2, username: 'user', password: 'user123', role: 'user' },
];

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(private readonly jwt: JwtService) {}

  login(username: string, password: string) {
    const user = USERS.find((u) => u.username === username && u.password === password);
    if (!user) throw new UnauthorizedException('Invalid username or password');
    this.logger.log(`Login: ${username} (${user.role})`);
    const payload = { sub: user.id, username: user.username, role: user.role };
    return { access_token: this.jwt.sign(payload), user: { id: user.id, username: user.username, role: user.role } };
  }
}
