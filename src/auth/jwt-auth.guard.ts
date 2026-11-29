import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Guard: delegates to the 'jwt' Passport strategy — no token = 401.
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
