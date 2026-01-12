// src/common/interfaces/googleUser.interface.ts
import { Request } from 'express';

interface GoogleUser {
  googleId: string; // ✅ Thêm googleId
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  picture: string | null;
  accessToken: string;
}

export interface GoogleAuthRequest extends Request {
  user: GoogleUser;
}
