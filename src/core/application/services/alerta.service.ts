// src/core/application/services/alerta.service.ts
import { Injectable, Inject } from '@nestjs/common';
import * as alertaRepositoryPort from '../../domain/ports/alerta.repository.port';
import { ALERTA_REPOSITORY } from '../tokens';
import { CreateAlertaDto } from '../dto/create-alerta.dto';
import { Alerta } from '../../domain/entities/alerta.entity';
import { AlertaDto } from '../dto/alerta.dto';

@Injectable()
export class AlertaService {
  constructor(
    @Inject(ALERTA_REPOSITORY)
    private readonly repo: alertaRepositoryPort.AlertaRepositoryPort,
  ) {}

  async create(dto: CreateAlertaDto): Promise<AlertaDto> {
    const entidad = new Alerta(
      BigInt(0),
      dto.id_admin,
      dto.titulo,
      dto.descripcion,
      dto.fecha_hora,
      dto.estado,
    );
    const guardada = await this.repo.save(entidad);
    return { ...guardada } as AlertaDto;
  }

  async findAll(): Promise<AlertaDto[]> {
    const list = await this.repo.findAll();
    return list.map(a => ({ ...a })) as AlertaDto[];
  }

  async findById(id: bigint): Promise<AlertaDto | null> {
    const alerta = await this.repo.findById(id);
    return alerta ? ({ ...alerta } as AlertaDto) : null;
  }
}
