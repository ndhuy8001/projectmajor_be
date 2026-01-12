// src/common/interfaces/jwtPayload.inteface.ts
import { Role } from '../enums/role.enum';

export interface JwtPayload {
  userId: string;
  username: string;
  roles: Role[];
}
