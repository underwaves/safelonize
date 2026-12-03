export interface NavLinkItem {
  name: string;
  desktopExtra?: string;
  path: string;
  icon: string;
}

export const NAV_LINKS: NavLinkItem[] = [
  { name: 'หน้าแรก', path: '/', icon: '🏠' },
  { name: 'ผลงาน', desktopExtra: ' (Gallery)', path: '/gallery', icon: '🎨' },
  { name: 'บริการ', path: '/services', icon: '✨' },
  { name: 'เรทราคา', path: '/rates', icon: '🏷️' },
  { name: 'สถานะคิว', path: '/queue', icon: '⏳' },
  { name: 'รีวิว', path: '/reviews', icon: '💌' },
  { name: 'ติดต่อเรา', path: '/contact', icon: '💬' },
];
