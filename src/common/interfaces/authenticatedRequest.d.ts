// src/common/interfaces/authenticatedRequest.interface.ts
import { JwtPayload } from './jwtPayload';

export interface AuthenticatedRequest extends Request {
  user: JwtPayload;
}
