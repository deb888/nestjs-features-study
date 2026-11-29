import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { Controller, Get, UseInterceptors } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

// Caching: the first call runs the handler, repeats within 5s return the cached value.
@ApiTags('cache-demo')
@Controller({ path: 'cache-demo', version: '1' })
export class CacheDemoController {
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(5000)
  @Get('time')
  time() {
    return { now: new Date().toISOString(), note: 'Call me twice within 5 seconds — same value, served from cache.' };
  }
}
