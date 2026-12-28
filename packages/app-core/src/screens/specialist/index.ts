import type { Screen } from '../../screen.js';
import { caDaDong, hoSo, khongGian, phanCong, ungDung } from './cases.js';
import { quanLyNhom, raDa, raSoat, thongBaoCv, xacMinh, yKien } from './team.js';

export const SPECIALIST_SCREENS: Screen[] = [
  khongGian,
  phanCong,
  hoSo,
  ungDung,
  yKien,
  raSoat,
  caDaDong,
  quanLyNhom,
  raDa,
  xacMinh,
  thongBaoCv,
];
