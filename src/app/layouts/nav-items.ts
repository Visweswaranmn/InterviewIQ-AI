import { FileText, User, type LucideIcon } from 'lucide-react';
import { ROUTES } from '@/constants/routes';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

/**
 * Primary navigation for the authenticated app. Items are added here as feature
 * modules land, keeping the sidebar and any future command palette in sync.
 */
export const NAV_ITEMS: NavItem[] = [
  { label: 'Resumes', to: ROUTES.resumes, icon: FileText },
  { label: 'Profile', to: ROUTES.profile, icon: User },
];
