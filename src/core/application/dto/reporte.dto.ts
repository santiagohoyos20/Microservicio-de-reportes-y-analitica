import { ApiProperty } from '@nestjs/swagger';

export class ReporteTelemetriaDto {
  @ApiProperty()
  vehicle_id: string;

  @ApiProperty()
  latitud: number;

  @ApiProperty()
  longitud: number;

  @ApiProperty()
  timestamp: Date;

  @ApiProperty()
  distancia_desde_alerta_km?: number;
}

export class ReporteAlertaDto {
  @ApiProperty()
  id_reporte: bigint;

  @ApiProperty()
  id_alerta: bigint;

  @ApiProperty()
  vehicle_id: string;

  @ApiProperty()
  latitud: number;

  @ApiProperty()
  longitud: number;

  @ApiProperty()
  timestamp: Date;

  @ApiProperty()
  distancia_km?: number;

  @ApiProperty()
  creado_en: Date;
}

export class QueryReporteDto {
  @ApiProperty({ required: false })
  vehicle_id?: string;

  @ApiProperty({ required: false })
  start_date?: string;

  @ApiProperty({ required: false })
  end_date?: string;
}

export class ReporteConsolidadoDto {
  @ApiProperty()
  id_alerta: bigint;

  @ApiProperty()
  titulo: string;

  @ApiProperty()
  descripcion: string;

  @ApiProperty()
  fecha_hora_alerta: Date;

  @ApiProperty()
  total_buses_detectados: number;

  @ApiProperty({ type: [ReporteTelemetriaDto] })
  ubicaciones_buses: ReporteTelemetriaDto[];
}