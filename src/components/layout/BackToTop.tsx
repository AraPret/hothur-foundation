'use client';

import { ArrowUpIcon } from 'lucide-react';

import { useLenis } from '@/components/motion/SmoothScrollProvider';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';

export function BackToTop() {
  const { scrollTo } = useLenis();
  return (
    <Button
      variant="pill"
      size="sm"
      icon={<Icon icon={ArrowUpIcon} size={16} />}
      className="self-start"
      onClick={() => scrollTo(0)}
    >
      Back to top
    </Button>
  );
}
