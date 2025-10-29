import { Module } from '@nestjs/common';
import { AlertaModule } from './interface/http/modules/alerta.module';
import { TelemetryGrpcClient } from './infrastructure/grpc/telemetry-grpc.client';
import { ReporteService } from './core/application/services/reporte.service';
import { ReporteController } from './interface/http/controllers/reporte.controller';
import { TelemetriaRepository } from './infrastructure/persistence/repositories/telemetria.repository';
import { TELEMETRIA_REPOSITORY } from './core/application/tokens';

@Module({
  imports: [AlertaModule],
  controllers: [ReporteController],
  providers: [
    TelemetryGrpcClient,
    ReporteService,]
})
export class AppModule {}
