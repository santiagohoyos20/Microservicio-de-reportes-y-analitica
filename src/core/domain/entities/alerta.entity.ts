export class Alerta {
  constructor(
    public readonly id_alerta: bigint,
    public readonly id_admin: bigint,
    public titulo: string,
    public descripcion: string,
    public fecha_hora: Date,
    public estado: string,
  ) {}
}