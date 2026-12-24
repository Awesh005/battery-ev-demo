import {
  LayoutDashboard,
  Package,
  MessageSquareText,
  ShoppingBag,
  Users,
  ShieldCheck,
  Boxes,
  Wrench,
  CreditCard,
  Layers,
  BarChart3,
  Settings,
} from 'lucide-react';
import type { AdminRole } from '../types';

export interface AdminNavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: AdminRole[];
  end?: boolean;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, roles: ['super_admin', 'sales', 'service', 'accounts'], end: true },
  { to: '/admin/products', label: 'Products', icon: Package, roles: ['super_admin', 'sales'] },
  { to: '/admin/enquiries', label: 'Enquiries', icon: MessageSquareText, roles: ['super_admin', 'sales'] },
  { to: '/admin/bookings', label: 'Orders & Bookings', icon: ShoppingBag, roles: ['super_admin', 'sales', 'accounts'] },
  { to: '/admin/customers', label: 'Customers', icon: Users, roles: ['super_admin', 'sales', 'service', 'accounts'] },
  { to: '/admin/warranty', label: 'Warranty', icon: ShieldCheck, roles: ['super_admin', 'service'] },
  { to: '/admin/stock', label: 'Stock', icon: Boxes, roles: ['super_admin', 'sales', 'service'] },
  { to: '/admin/service', label: 'Service Desk', icon: Wrench, roles: ['super_admin', 'service'] },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard, roles: ['super_admin', 'accounts'] },
  { to: '/admin/cms', label: 'CMS', icon: Layers, roles: ['super_admin'] },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3, roles: ['super_admin', 'sales', 'service', 'accounts'] },
  { to: '/admin/settings', label: 'Settings', icon: Settings, roles: ['super_admin'] },
];

export function canAccess(role: AdminRole, path: string): boolean {
  const match = ADMIN_NAV_ITEMS.find((i) => (i.end ? path === i.to : path.startsWith(i.to)));
  if (!match) return true;
  return match.roles.includes(role);
}
