import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';

// ConfigModule: typed access to env vars (PORT, APP_NAME, JWT_EXPIRES_IN).
@ApiTags('config-demo')
@Controller({ path: 'config-demo', version: '1' })
export class ConfigDemoController {
  constructor(private readonly config: ConfigService) {}

  @Get()
  show() {
    return {
      appName: this.config.get<string>('APP_NAME', 'nestjs-features-study'),
      port: this.config.get<string>('PORT', '3000'),
      jwtExpiresIn: this.config.get<string>('JWT_EXPIRES_IN', '3600'),
      nodeEnv: this.config.get<string>('NODE_ENV', 'development'),
    };
  }
}
