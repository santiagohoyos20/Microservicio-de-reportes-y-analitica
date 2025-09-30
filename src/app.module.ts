import { Module } from '@nestjs/common';
import { AlertaModule } from './interface/http/modules/alerta.module';

@Module({
  imports: [AlertaModule],
})
export class AppModule {}
