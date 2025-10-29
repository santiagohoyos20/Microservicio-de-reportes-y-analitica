export interface TelemetriaRegistro {
  id: bigint;
  vehicle_id: string;
  latitud: number;
  longitud: number;
  timestamp: Date;
  creado_en: Date;
}

export interface TelemetriaRepositoryPort {
  save(registro: Omit<TelemetriaRegistro, 'id' | 'creado_en'>): Promise<TelemetriaRegistro>;
  findByVehicleId(vehicleId: string, limit?: number): Promise<TelemetriaRegistro[]>;
  findByVehicleIdAndDateRange(
    vehicleId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<TelemetriaRegistro[]>;
}