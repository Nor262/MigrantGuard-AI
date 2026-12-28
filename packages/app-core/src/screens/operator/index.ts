import type { Screen } from '../../screen.js';
import { tongQuan, duyetNhanh, xacMinhTk, vaiTro, hangDoi } from './admin.js';
import { nguonLuat, triThuc, tacDong } from './knowledge.js';
import { chinhSachRaDa, chinhSachDongY, tinhNang, giamSatAi } from './policy.js';
import { suCo, danhBa, khoa, thongBaoVh } from './security.js';

export const OPERATOR_SCREENS: Screen[] = [
  tongQuan,
  hangDoi,
  thongBaoVh,
  xacMinhTk,
  vaiTro,
  danhBa,
  nguonLuat,
  triThuc,
  tacDong,
  giamSatAi,
  chinhSachRaDa,
  chinhSachDongY,
  tinhNang,
  suCo,
  khoa,
  duyetNhanh,
];
