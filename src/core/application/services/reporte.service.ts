import { Injectable, Inject, Logger } from '@nestjs/common';
import { TelemetryGrpcClient, TelemetryData } from '../../.././infrastructure/grpc/telemetry-grpc.client';
import { AlertaService } from './alerta.service';
import { TELEMETRIA_REPOSITORY } from '../tokens';
import * as telemetriaRepositoryPort from '../../domain/ports/telemetria.repository.port';
import {
  ReporteTelemetriaDto,
  ReporteConsolidadoDto,
  QueryReporteDto,
} from '../dto/reporte.dto';

@Injectable()
export class ReporteService {
  private readonly logger = new Logger(ReporteService.name);

  constructor(
    private readonly telemetryClient: TelemetryGrpcClient,
    private readonly alertaService: AlertaService,
    @Inject(TELEMETRIA_REPOSITORY)
    private readonly telemetriaRepo: telemetriaRepositoryPort.TelemetriaRepositoryPort,
  ) {}

  // Calcular distancia entre dos puntos (fórmula de Haversine)
  private calcularDistancia(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371; // Radio de la Tierra en km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  async obtenerUbicacionActualBus(vehicleId: string): Promise<ReporteTelemetriaDto> {
    try {
      const telemetry = await this.telemetryClient.getCurrentLocation(vehicleId);
      
      // Guardar en BD local
      await this.telemetriaRepo.save({
        vehicle_id: telemetry.vehicle_id,
        latitud: telemetry.location.coordinates[1],
        longitud: telemetry.location.coordinates[0],
        timestamp: new Date(telemetry.last_update),
      });

      return {
        vehicle_id: telemetry.vehicle_id,
        latitud: telemetry.location.coordinates[1],
        longitud: telemetry.location.coordinates[0],
        timestamp: new Date(telemetry.last_update),
      };
    } catch (error) {
      this.logger.error(`Error obteniendo ubicación de ${vehicleId}:`, error);
      throw error;
    }
  }

  async obtenerHistorialBus(query: QueryReporteDto): Promise<ReporteTelemetriaDto[]> {
    if (!query.vehicle_id) {
      throw new Error('vehicle_id es requerido');
    }

    try {
      const telemetryList = await this.telemetryClient.getLocationHistory(
        query.vehicle_id,
        query.start_date || new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        query.end_date || new Date().toISOString(),
      );

      // Guardar en BD local
      for (const tel of telemetryList) {
        await this.telemetriaRepo.save({
          vehicle_id: tel.vehicle_id,
          latitud: tel.location.coordinates[1],
          longitud: tel.location.coordinates[0],
          timestamp: new Date(tel.last_update),
        });
      }

      return telemetryList.map(tel => ({
        vehicle_id: tel.vehicle_id,
        latitud: tel.location.coordinates[1],
        longitud: tel.location.coordinates[0],
        timestamp: new Date(tel.last_update),
      }));
    } catch (error) {
      this.logger.error(`Error obteniendo historial:`, error);
      throw error;
    }
  }

  async generarReporteAlerta(idAlerta: bigint): Promise<ReporteConsolidadoDto> {
    const alerta = await this.alertaService.findById(idAlerta);
    if (!alerta) {
      throw new Error('Alerta no encontrada');
    }

    // Obtener lista de buses (aquí deberías tener tu lista de buses)
    const buses = ['bus321', 'bus322', 'bus323']; // Ejemplo
    const ubicaciones: ReporteTelemetriaDto[] = [];

    for (const busId of buses) {
      try {
        const ubicacion = await this.obtenerUbicacionActualBus(busId);
        ubicaciones.push(ubicacion);
      } catch (error) {
        this.logger.warn(`No se pudo obtener ubicación de ${busId}`);
      }
    }

    return {
      id_alerta: alerta.id_alerta,
      titulo: alerta.titulo,
      descripcion: alerta.descripcion,
      fecha_hora_alerta: alerta.fecha_hora,
      total_buses_detectados: ubicaciones.length,
      ubicaciones_buses: ubicaciones,
    };
  }

  async generarReporteBusesCercanos(
    latitud: number,
    longitud: number,
    radioKm: number = 5,
  ): Promise<ReporteTelemetriaDto[]> {
    const buses = ['bus321', 'bus322', 'bus323']; // Lista de buses
    const busesCercanos: ReporteTelemetriaDto[] = [];

    for (const busId of buses) {
      try {
        const ubicacion = await this.obtenerUbicacionActualBus(busId);
        const distancia = this.calcularDistancia(
          latitud,
          longitud,
          ubicacion.latitud,
          ubicacion.longitud,
        );

        if (distancia <= radioKm) {
          busesCercanos.push({
            ...ubicacion,
            distancia_desde_alerta_km: distancia,
          });
        }
      } catch (error) {
        this.logger.warn(`Error procesando ${busId}`);
      }
    }

    return busesCercanos.sort(
      (a, b) => (a.distancia_desde_alerta_km || 0) - (b.distancia_desde_alerta_km || 0),
    );
  }
}