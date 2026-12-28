import type { Role } from '@migrantguard/app-core';
import type { IconName } from '../ui/Icon';

interface Tab {
  slug: string;
  label: string;
  icon: IconName;
}

export const TABS: Record<Role, Tab[]> = {
  worker: [
    { slug: 'tong-quan', label: 'Tổng quan', icon: 'bars' },
    { slug: 'kiem-tra-luong', label: 'Kiểm tra lương', icon: 'check' },
    { slug: 'kho-bang-chung', label: 'Bằng chứng', icon: 'folder' },
  ],
  specialist: [
    { slug: 'khong-gian-ho-tro', label: 'Hàng ca', icon: 'inbox' },
    { slug: 'y-kien-phap-ly', label: 'Ý kiến', icon: 'flag' },
    { slug: 'thong-bao', label: 'Thông báo', icon: 'bell' },
  ],
  operator: [
    { slug: 'tong-quan', label: 'Tổng quan', icon: 'bars' },
    { slug: 'hang-doi', label: 'Hàng đợi', icon: 'inbox' },
    { slug: 'thong-bao', label: 'Thông báo', icon: 'bell' },
  ],
};

/** The add button's shortcuts, per role. Each opens the screen where that record is created. */
export const QUICK: Record<Role, Tab[]> = {
  worker: [
    { slug: 'nhat-ky-gio-lam', label: 'Ghi giờ làm', icon: 'clock' },
    { slug: 'so-chi-phi', label: 'Ghi chi phí', icon: 'wallet' },
    { slug: 'ho-so-hop-dong', label: 'Thêm chứng từ', icon: 'file' },
    { slug: 'kho-bang-chung', label: 'Lưu bằng chứng', icon: 'folder' },
    { slug: 'tro-ly', label: 'Hỏi trợ lý', icon: 'chat' },
    { slug: 'an-toan', label: 'Tôi cần giúp', icon: 'alert' },
  ],
  specialist: [],
  operator: [],
};
