import {
  Bot,
  FileText,
  GraduationCap,
  LayoutDashboard,
  MessagesSquare,
  Mic,
  Settings,
  User,
  type LucideIcon,
} from 'lucide-react';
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
  { label: 'Dashboard', to: ROUTES.dashboard, icon: LayoutDashboard },
  { label: 'Resumes', to: ROUTES.resumes, icon: FileText },
  { label: 'Questions', to: ROUTES.questions, icon: MessagesSquare },
  { label: 'Mock Interview', to: ROUTES.mockInterview, icon: Bot },
  { label: 'Voice Interview', to: ROUTES.voiceInterview, icon: Mic },
  { label: 'Learning Plan', to: ROUTES.learningPlan, icon: GraduationCap },
  { label: 'Profile', to: ROUTES.profile, icon: User },
  { label: 'Settings', to: ROUTES.settings, icon: Settings },
];
