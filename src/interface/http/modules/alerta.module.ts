import { Module } from '@nestjs/common';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service';
import { AlertaRepository } from '../../../infrastructure/prisma/alerta.repository';
import { ALERTA_REPOSITORY } from '../../../core/application/tokens';
import { AlertaService } from '../../../core/application/services/alerta.service';
import { AlertaController } from '../controllers/alerta.controller';

@Module({
  imports: [],
  controllers: [AlertaController],
  providers: [
    PrismaService,
    AlertaService,
    {
      provide: ALERTA_REPOSITORY,
      useClass: AlertaRepository,
    },
  ],
})
export class AlertaModule {}
