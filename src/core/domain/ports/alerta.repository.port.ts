import { Alerta } from '../entities/alerta.entity';

export interface AlertaRepositoryPort {
  save(alerta: Alerta): Promise<Alerta>;
  findById(id: bigint): Promise<Alerta | null>;
  findAll(): Promise<Alerta[]>;
}
