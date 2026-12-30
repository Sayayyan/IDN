import type { SVGProps } from "react";

export type IconComponent = (props: SVGProps<SVGSVGElement>) => React.ReactElement;

/** Re-export the shared inline icon set plus sidebar-specific icons. */
export {
  LayoutDashboardIcon,
  GlobeIcon,
  MapIcon,
  AwardIcon,
  UserIcon,
  SettingsIcon,
  BookOpenIcon,
  ClipboardCheckIcon,
  TrendingUpIcon,
  RefreshIcon,
  ScaleIcon,
  TrophyIcon,
  TargetIcon,
  UsersIcon,
} from "@/components/ui/icons";

export const MenuIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    aria-hidden="true"
    {...p}
  >
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

export const XIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    aria-hidden="true"
    {...p}
  >
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);
