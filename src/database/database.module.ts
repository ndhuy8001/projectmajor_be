// database.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (cfs: ConfigService) => ({
        uri: cfs.get<string>('database.uri'),
        dbName: cfs.get<string>('database.name'),
      }),
    }),
  ],
})
export class DatabaseModule {}
