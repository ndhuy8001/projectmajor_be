// src/common/interfaces/jwtAuthRequest.interface.ts
import { Request } from 'express';
import { JwtPayload } from './jwtPayload';

export interface JwtAuthRequest extends Request {
  user: JwtPayload;
}
