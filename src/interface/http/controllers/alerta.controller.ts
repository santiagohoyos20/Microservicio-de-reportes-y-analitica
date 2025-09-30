import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { AlertaService } from '../../../core/application/services/alerta.service';
import * as createAlertaDto from '../../../core/application/dto/create-alerta.dto';
import { AlertaDto } from '../../../core/application/dto/alerta.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('alertas')
@Controller('alertas')
export class AlertaController {
  constructor(private readonly service: AlertaService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nueva alerta' })
  async create(@Body() dto: createAlertaDto.CreateAlertaDto): Promise<AlertaDto> {
    return this.service.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las alertas' })
  async findAll(): Promise<AlertaDto[]> {
    return this.service.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener alerta por id' })
  async findById(@Param('id') id: string): Promise<AlertaDto | null> {
    return this.service.findById(BigInt(id));
  }
}
