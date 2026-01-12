// utils/generate-username.ts
import { v4 as uuidv4 } from 'uuid';

export function generateUsername(fullname: string): string {
  if (!fullname) return `user_${uuidv4().slice(0, 8)}`;

  // chuẩn hoá: bỏ dấu, chuyển thường
  let base = fullname
    .normalize('NFD') // tách dấu
    .replace(/[\u0300-\u036f]/g, '') // xoá dấu
    .replace(/[^a-zA-Z0-9 ]/g, '') // bỏ ký tự lạ
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '.'); // đổi space thành .

  if (!base) {
    base = `user_${uuidv4().slice(0, 8)}`;
  }

  return base;
}
