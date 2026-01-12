import { Exclude, Expose } from 'class-transformer';

export class LoginResponseDto {
  @Expose()
  _id: string;

  @Expose()
  username: string;

  @Expose()
  email: string;

  @Expose()
  role: string;

  @Exclude()
  password: string;
}
