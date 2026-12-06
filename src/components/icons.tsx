import type { ComponentType } from "react";
import {
  Activity,
  Baby,
  Gem,
  Scissors,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type IconProps = { className?: string };

function base(props: IconProps, children: React.ReactNode) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
      aria-hidden
    >
      {children}
    </svg>
  );
}

export function ToothIcon({ className }: IconProps) {
  return base(
    { className },
    <path d="M12 5.6c-1.6-1.3-3.1-2.1-5-2.1-2.7 0-4.2 2.2-4.2 4.9 0 1.9.7 3.4 1.4 5.1.6 1.7 1 3.8 1.4 5.5.3 1.3.9 2.6 2.2 2.6 1.9 0 1.7-3.3 2.4-5.4.2-.8.7-1.7 1.8-1.7s1.6.9 1.8 1.7c.7 2.1.5 5.4 2.4 5.4 1.3 0 1.9-1.3 2.2-2.6.4-1.7.8-3.8 1.4-5.5.7-1.7 1.4-3.2 1.4-5.1 0-2.7-1.5-4.9-4.2-4.9-1.9 0-3.4.8-5 2.1z" />
  );
}

export function ImplantIcon({ className }: IconProps) {
  return base(
    { className },
    <>
      <path d="M7.4 3h9.2v3.2c0 1.7-1.2 2.8-2.9 2.8h-3.4c-1.7 0-2.9-1.1-2.9-2.8V3z" />
      <path d="M10.2 9v9.3c0 1.6.8 2.7 1.8 2.7s1.8-1.1 1.8-2.7V9" />
      <path d="M10.2 12h3.6" />
      <path d="M10.2 15h3.6" />
      <path d="M10.5 18h3" />
    </>
  );
}

export function BracesIcon({ className }: IconProps) {
  return base(
    { className },
    <>
      <path d="M3 13.5h18" />
      <rect x="5" y="11.3" width="3.4" height="4.4" rx="1" />
      <rect x="10.3" y="11.3" width="3.4" height="4.4" rx="1" />
      <rect x="15.6" y="11.3" width="3.4" height="4.4" rx="1" />
    </>
  );
}

export function CrownIcon({ className }: IconProps) {
  return base(
    { className },
    <>
      <path d="M4.6 16.6 3.2 7.8l4.6 3.5L12 5l4.2 6.3 4.6-3.5-1.4 8.8H4.6z" />
      <path d="M5.5 20h13" />
    </>
  );
}

const SERVICE_ICONS: Record<string, ComponentType<IconProps>> = {
  tooth: ToothIcon,
  implant: ImplantIcon,
  braces: BracesIcon,
  crown: CrownIcon,
  baby: Baby,
  sparkles: Sparkles,
  scissors: Scissors,
  gem: Gem,
  activity: Activity,
  shield: ShieldCheck,
};

export function ServiceIcon({ icon, className }: { icon: string; className?: string }) {
  const Cmp = SERVICE_ICONS[icon] ?? ToothIcon;
  return <Cmp className={className} />;
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-[32%] bg-gradient-to-br from-aqua-400 to-aqua-600 text-white ${className ?? ""}`}
    >
      <span className="absolute inset-x-0 top-0 h-1/2 bg-white/20 [border-radius:0_0_50%_50%]" />
      <ToothIcon className="relative h-[58%] w-[58%]" />
    </span>
  );
}
