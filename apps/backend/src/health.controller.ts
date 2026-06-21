import { Controller, Get } from '@nestjs/common';

@Controller()
export class HealthController {
  // Public liveness probe for platform health checks (Koyeb/Render/Fly).
  @Get()
  root(): { status: string; service: string } {
    return { status: 'ok', service: 'chat-demo-backend' };
  }

  @Get('health')
  health(): { status: string } {
    return { status: 'ok' };
  }
}
