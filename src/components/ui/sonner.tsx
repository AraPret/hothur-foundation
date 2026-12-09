'use client';

import { CircleCheckIcon, InfoIcon, OctagonXIcon, TriangleAlertIcon } from 'lucide-react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';

import { ChakraSpinner } from '@/components/brand/ChakraSpinner';

/**
 * Toasts in the brand palette. The site is dark-first with no theme toggle, so the theme is fixed
 * to dark (shadcn's version reads it from next-themes, which this project doesn't use).
 */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-green" strokeWidth={1.5} />,
        info: <InfoIcon className="size-4 text-chakra" strokeWidth={1.5} />,
        warning: <TriangleAlertIcon className="size-4 text-saffron" strokeWidth={1.5} />,
        error: <OctagonXIcon className="size-4 text-danger" strokeWidth={1.5} />,
        loading: <ChakraSpinner size={16} decorative />,
      }}
      style={
        {
          '--normal-bg': 'var(--popover)',
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--border-radius': 'var(--radius-card)',
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
