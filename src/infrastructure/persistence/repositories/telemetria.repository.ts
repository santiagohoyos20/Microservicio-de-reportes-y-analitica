import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  TelemetriaRepositoryPort,
  TelemetriaRegistro,
} from '../../../core/domain/ports/telemetria.repository.port';

@Injectable()
export class TelemetriaRepository implements TelemetriaRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async save(registro: Omit<TelemetriaRegistro, 'id' | 'creado_en'>): Promise<TelemetriaRegistro> {
    const saved = await this.prisma.telemetriaRegistro.create({
      data: registro,
    });
    return saved as TelemetriaRegistro;
  }

  async findByVehicleId(vehicleId: string, limit = 100): Promise<TelemetriaRegistro[]> {
    const records = await this.prisma.telemetriaRegistro.findMany({
      where: { vehicle_id: vehicleId },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
    return records as TelemetriaRegistro[];
  }

  async findByVehicleIdAndDateRange(
    vehicleId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<TelemetriaRegistro[]> {
    const records = await this.prisma.telemetriaRegistro.findMany({
      where: {
        vehicle_id: vehicleId,
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { timestamp: 'asc' },
    });
    return records as TelemetriaRegistro[];
  }
}