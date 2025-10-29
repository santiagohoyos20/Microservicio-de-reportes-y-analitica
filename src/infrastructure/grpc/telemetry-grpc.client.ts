import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { join } from 'path';

export interface TelemetryLocation {
  type: string;
  coordinates: number[];
}

export interface TelemetryData {
  id: string;
  vehicle_id: string;
  last_update: string;
  location: TelemetryLocation;
}

export interface TelemetryDataList {
  data: TelemetryData[];
}

@Injectable()
export class TelemetryGrpcClient implements OnModuleInit {
  private client: any;
  private readonly logger = new Logger(TelemetryGrpcClient.name);

  async onModuleInit() {
    const PROTO_PATH = join(__dirname, '../../proto/telemetry.proto');
    
    const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
      keepCase: true,
      longs: String,
      enums: String,
      defaults: true,
      oneofs: true,
    });

    const telemetryProto = grpc.loadPackageDefinition(packageDefinition).telemetry as any;

    this.client = new telemetryProto.TelemetryService(
      process.env.TELEMETRY_GRPC_URL || 'localhost:50051',
      grpc.credentials.createInsecure(),
    );

    this.logger.log('gRPC client initialized');
  }

  async getCurrentLocation(vehicleId: string): Promise<TelemetryData> {
    return new Promise((resolve, reject) => {
      this.client.GetCurrentLocation(
        { vehicle_id: vehicleId },
        (error: any, response: TelemetryData) => {
          if (error) {
            this.logger.error(`Error getting location for ${vehicleId}:`, error);
            reject(error);
          } else {
            resolve(response);
          }
        },
      );
    });
  }

  async getLocationHistory(
    vehicleId: string,
    startDate: string,
    endDate: string,
  ): Promise<TelemetryData[]> {
    return new Promise((resolve, reject) => {
      this.client.GetLocationHistory(
        { vehicle_id: vehicleId, start_date: startDate, end_date: endDate },
        (error: any, response: TelemetryDataList) => {
          if (error) {
            this.logger.error(`Error getting history for ${vehicleId}:`, error);
            reject(error);
          } else {
            resolve(response.data || []);
          }
        },
      );
    });
  }

  streamLocations(vehicleId: string, onData: (data: TelemetryData) => void, onError?: (error: any) => void) {
    const stream = this.client.StreamLocations({ vehicle_id: vehicleId });

    stream.on('data', (data: TelemetryData) => {
      onData(data);
    });

    stream.on('error', (error: any) => {
      this.logger.error(`Stream error for ${vehicleId}:`, error);
      if (onError) onError(error);
    });

    stream.on('end', () => {
      this.logger.log(`Stream ended for ${vehicleId}`);
    });

    return stream;
  }
}