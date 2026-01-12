import { registerAs } from '@nestjs/config';
import { IsString, IsNotEmpty, Matches } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { validateSync } from 'class-validator';
import { parseTimeToMs } from '@/common/utils/parse-time-to-ms.util';

class TokenConfigSchema {
  @IsString()
  @IsNotEmpty()
  ACCESS_TOKEN_SECRET: string;

  @IsString()
  @IsNotEmpty()
  REFRESH_TOKEN_SECRET: string;

  @IsString()
  @Matches(/^\d+[smhd]$/, { message: 'Must be in format: 15m, 7d, 1h, etc.' })
  ACCESS_TOKEN_EXPIRES: string;

  @IsString()
  @Matches(/^\d+[smhd]$/, { message: 'Must be in format: 15m, 7d, 1h, etc.' })
  REFRESH_TOKEN_EXPIRES: string;
}

function validateConfig(config: Record<string, unknown>) {
  const validatedConfig = plainToClass(TokenConfigSchema, config, {
    enableImplicitConversion: true,
  });

  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(
      `❌ Token config validation failed:\n${errors.map((e) => Object.values(e.constraints || {})).join('\n')}`,
    );
  }

  return validatedConfig;
}

export default registerAs('token', (): TokenConfig => {
  const config = {
    ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
    REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,
    ACCESS_TOKEN_EXPIRES: process.env.ACCESS_TOKEN_EXPIRES || '15m',
    REFRESH_TOKEN_EXPIRES: process.env.REFRESH_TOKEN_EXPIRES || '7d',
  };

  const validated = validateConfig(config);

  return {
    access: {
      secret: validated.ACCESS_TOKEN_SECRET,
      expiresIn: validated.ACCESS_TOKEN_EXPIRES,
      expiresMs: parseTimeToMs(validated.ACCESS_TOKEN_EXPIRES),
    },
    refresh: {
      secret: validated.REFRESH_TOKEN_SECRET,
      expiresIn: validated.REFRESH_TOKEN_EXPIRES,
      expiresMs: parseTimeToMs(validated.REFRESH_TOKEN_EXPIRES),
    },
  };
});

export type TokenConfig = {
  access: {
    secret: string;
    expiresIn: string;
    expiresMs: number;
  };
  refresh: {
    secret: string;
    expiresIn: string;
    expiresMs: number;
  };
};
