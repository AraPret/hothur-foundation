'use client';

import { useRouter } from 'next/navigation';

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import type { SearchEntry } from '@/lib/navigation';

const GROUPS: SearchEntry['group'][] = ['Causes', 'Initiatives', 'Programmes', 'Awards', 'Press'];

/** Every typed word must appear in the title or meta; cmdk's fuzzy match is too loose for prose. */
function matchWords(_id: string, search: string, keywords: string[] = []): number {
  const text = keywords.join(' ').toLowerCase();
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return words.every((word) => text.includes(word)) ? 1 : 0;
}

interface SearchDialogProps {
  entries: SearchEntry[];
  /** Text to start with. */
  initialQuery?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Site search (⌘K / Ctrl+K) over the content layer. */
export function SearchDialog({
  entries,
  initialQuery = '',
  open,
  onOpenChange,
}: SearchDialogProps) {
  const router = useRouter();
  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search"
      description="Search causes, initiatives, programmes, awards and press."
      filter={matchWords}
      showCloseButton={false}
      className="top-[15vh] translate-y-0 sm:max-w-xl"
    >
      <CommandInput
        defaultQuery={initialQuery}
        placeholder="Search causes, programmes, awards…"
        aria-label="Search"
      />
      <CommandList data-lenis-prevent="" className="max-h-[min(24rem,55vh)]">
        <CommandEmpty>Nothing found. Try another word.</CommandEmpty>
        {GROUPS.map((group) => (
          <CommandGroup key={group} heading={group}>
            {entries
              .filter((entry) => entry.group === group)
              .map((entry) => (
                <CommandItem
                  key={entry.id}
                  // Titles repeat (the same award won twice); ids never do.
                  value={entry.id}
                  keywords={[entry.title, entry.meta ?? '']}
                  onSelect={() => {
                    onOpenChange(false);
                    router.push(entry.href);
                  }}
                >
                  <span lang={entry.lang} className="min-w-0 flex-1">
                    {entry.title}
                  </span>
                  {entry.meta && (
                    <span className="shrink-0 text-xs text-fg-muted">{entry.meta}</span>
                  )}
                </CommandItem>
              ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  );
}
