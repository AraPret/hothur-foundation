import type { ComponentProps, ElementType } from 'react';

import { cn } from '@/lib/utils';

type ContainerProps<T extends ElementType> = { as?: T } & Omit<ComponentProps<T>, 'as'>;

/** Site-width wrapper: max 1320px, 16 / 32 / 64px gutters (container-site). */
export function Container<T extends ElementType = 'div'>({
  as,
  className,
  ...props
}: ContainerProps<T>) {
  const Tag: ElementType = as ?? 'div';
  return <Tag className={cn('container-site', className)} {...props} />;
}
