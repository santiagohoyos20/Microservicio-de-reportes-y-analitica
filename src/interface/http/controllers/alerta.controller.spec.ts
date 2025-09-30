import { Test, TestingModule } from '@nestjs/testing';
import { AlertaController } from './alerta.controller';
import { AlertaService } from '../../../core/application/services/alerta.service';
import { CreateAlertaDto } from '../../../core/application/dto/create-alerta.dto';
import { AlertaDto } from '../../../core/application/dto/alerta.dto';

describe('AlertaController', () => {
  let controller: AlertaController;
  let service: AlertaService;

  const mockAlerta: AlertaDto = {
    id_alerta: BigInt(1),
    id_admin: BigInt(100),
    titulo: 'Prueba',
    descripcion: 'Descripción de prueba',
    fecha_hora: new Date(),
    estado: 'activa',
  };

  const mockService = {
    create: jest.fn().mockResolvedValue(mockAlerta),
    findAll: jest.fn().mockResolvedValue([mockAlerta]),
    findById: jest.fn().mockResolvedValue(mockAlerta),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AlertaController],
      providers: [
        {
          provide: AlertaService,
          useValue: mockService,
        },
      ],
    }).compile();

    controller = module.get<AlertaController>(AlertaController);
    service = module.get<AlertaService>(AlertaService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create an alerta', async () => {
    const dto: CreateAlertaDto = {
      id_admin: BigInt(100),
      titulo: 'Prueba',
      descripcion: 'Descripción de prueba',
      fecha_hora: new Date(),
      estado: 'activa',
    };
    const result = await controller.create(dto);
    expect(result).toEqual(mockAlerta);
    expect(service.create).toHaveBeenCalledWith(dto);
  });

  it('should return all alertas', async () => {
    const result = await controller.findAll();
    expect(result).toEqual([mockAlerta]);
    expect(service.findAll).toHaveBeenCalled();
  });

  it('should return alerta by id', async () => {
    const result = await controller.findById('1');
    expect(result).toEqual(mockAlerta);
    expect(service.findById).toHaveBeenCalledWith(BigInt('1'));
  });
});
