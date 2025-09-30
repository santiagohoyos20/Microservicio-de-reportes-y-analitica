export type AlertaDto = {
  id_alerta: bigint;
  id_admin: bigint;
  titulo: string;
  descripcion: string;
  fecha_hora: Date;
  estado: string;
};