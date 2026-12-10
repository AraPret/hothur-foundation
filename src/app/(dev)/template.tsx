import { PageEnter } from '@/components/transitions/PageEnter';

/** Fades each page in behind the Tricolour Wipe (see src/components/transitions). */
export default function DevTemplate({ children }: { children: React.ReactNode }) {
  return <PageEnter>{children}</PageEnter>;
}
