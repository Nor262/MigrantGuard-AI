import type { Screen } from '../../screen.js';
import { baoMat, batDau, caiDat, hanhTrinh, thongBao } from './account.js';
import { hoSoHopDong, soSanhHopDong } from './contracts.js';
import { bangChungChuDong, dinhChinh, dungLai, khoBangChung } from './evidence.js';
import { hoaTieu, laBan, luatDoi, troLy } from './legal.js';
import { loiDeNghi, moPhong, noVaGiaDinh, soChiPhi } from './money.js';
import { dieuHuong, tongQuan, tongQuanLaoDong, trangThai } from './overview.js';
import { kiemTraLuong } from './pay.js';
import { hieuChinh, nhatKy } from './shifts.js';
import { chiaSe, duocChiaSe, raDaThamGia, raDaTinHieu } from './sharing.js';
import { anToan, caHoTro, kenhHoTro } from './support.js';

/** Order matters: it is the order of the sidebar. The first screen is home. */
export const WORKER_SCREENS: Screen[] = [
  tongQuan,
  trangThai,
  hoSoHopDong,
  nhatKy,
  kiemTraLuong,
  hanhTrinh,
  laBan,
  troLy,
  dungLai,
  hoaTieu,
  moPhong,
  soChiPhi,
  noVaGiaDinh,
  khoBangChung,
  chiaSe,
  raDaThamGia,
  baoMat,
  caHoTro,
  kenhHoTro,
  thongBao,
  caiDat,
  batDau,
  soSanhHopDong,
  hieuChinh,
  anToan,
  luatDoi,
  loiDeNghi,
  dinhChinh,
  duocChiaSe,
  tongQuanLaoDong,
  dieuHuong,
  raDaTinHieu,
  bangChungChuDong,
];
