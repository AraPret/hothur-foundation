import type { LucideIcon, LucideProps } from 'lucide-react';

export interface IconProps extends Omit<LucideProps, 'ref'> {
  icon: LucideIcon;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  label?: string;
}

/** lucide-react icon with the brand defaults: 1.5px stroke, 20px, decorative unless labelled. */
export function Icon({
  icon: LucideComponent,
  label,
  size = 20,
  strokeWidth = 1.5,
  ...props
}: IconProps) {
  return (
    <LucideComponent
      size={size}
      strokeWidth={strokeWidth}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...props}
    />
  );
}
