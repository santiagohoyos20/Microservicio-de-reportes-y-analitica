import { Controller, Get, Post, Query, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ReporteService } from '../../../core/application/services/reporte.service';
import {
  ReporteTelemetriaDto,
  ReporteConsolidadoDto,
  QueryReporteDto,
} from '../../../core/application/dto/reporte.dto';

@ApiTags('reportes')
@Controller('reportes')
export class ReporteController {
  constructor(private readonly reporteService: ReporteService) {}

  @Get('bus/ubicacion/:vehicleId')
  @ApiOperation({ summary: 'Obtener ubicación actual de un bus' })
  async obtenerUbicacionBus(
    @Param('vehicleId') vehicleId: string,
  ): Promise<ReporteTelemetriaDto> {
    return this.reporteService.obtenerUbicacionActualBus(vehicleId);
  }

  @Get('bus/historial')
  @ApiOperation({ summary: 'Obtener historial de ubicaciones de un bus' })
  @ApiQuery({ name: 'vehicle_id', required: true })
  @ApiQuery({ name: 'start_date', required: false })
  @ApiQuery({ name: 'end_date', required: false })
  async obtenerHistorialBus(@Query() query: QueryReporteDto): Promise<ReporteTelemetriaDto[]> {
    return this.reporteService.obtenerHistorialBus(query);
  }

  @Get('alerta/:idAlerta')
  @ApiOperation({ summary: 'Generar reporte consolidado para una alerta' })
  async generarReporteAlerta(
    @Param('idAlerta') idAlerta: string,
  ): Promise<ReporteConsolidadoDto> {
    return this.reporteService.generarReporteAlerta(BigInt(idAlerta));
  }

  @Post('buses-cercanos')
  @ApiOperation({ summary: 'Obtener buses cercanos a una ubicación' })
  async obtenerBusesCercanos(
    @Body() body: { latitud: number; longitud: number; radio_km?: number },
  ): Promise<ReporteTelemetriaDto[]> {
    return this.reporteService.generarReporteBusesCercanos(
      body.latitud,
      body.longitud,
      body.radio_km || 5,
    );
  }
}