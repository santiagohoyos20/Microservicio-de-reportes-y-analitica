
import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { AlertaRepositoryPort } from '../../core/domain/ports/alerta.repository.port';
import { Alerta } from '../../core/domain/entities/alerta.entity';

@Injectable()
export class AlertaRepository implements AlertaRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async save(a: Alerta): Promise<Alerta> {
    const row = await this.prisma.alerta.create({
      data: {
        id_admin: a.id_admin,
        titulo: a.titulo,
        descripcion: a.descripcion,
        fecha_hora: a.fecha_hora,
        estado: a.estado,
      },
    });
    return new Alerta(
      row.id_alerta,
      row.id_admin,
      row.titulo,
      row.descripcion,
      row.fecha_hora,
      row.estado,
    );
  }

  async findById(id: bigint): Promise<Alerta | null> {
    const row = await this.prisma.alerta.findUnique({ where: { id_alerta: id } });
    if (!row) return null;
    return new Alerta(
      row.id_alerta,
      row.id_admin,
      row.titulo,
      row.descripcion,
      row.fecha_hora,
      row.estado,
    );
  }

  async findAll(): Promise<Alerta[]> {
    const rows = await this.prisma.alerta.findMany();
    return rows.map(row =>
      new Alerta(
        row.id_alerta,
        row.id_admin,
        row.titulo,
        row.descripcion,
        row.fecha_hora,
        row.estado,
      ),
    );
  }
}
