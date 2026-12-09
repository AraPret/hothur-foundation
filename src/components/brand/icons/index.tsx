import { Bloom, CategoryIconBase, type CategoryIconProps } from './CategoryIcon';

export type { CategoryIconProps } from './CategoryIcon';

/* Programme category icons in the chakra-flower style: a 24px line pictogram plus a bloom of
   three petals. Pass petalClassName="text-saffron" (or similar) to tint only the petals. */

export function EducationIcon({ petalClassName, ...props }: CategoryIconProps) {
  return (
    <CategoryIconBase {...props}>
      {/* open book */}
      <path d="M12 9.5c-2.6-1.6-5.6-2-8.5-1.3v11c2.9-.7 5.9-.3 8.5 1.3 2.6-1.6 5.6-2 8.5-1.3v-11c-2.9-.7-5.9-.3-8.5 1.3Z" />
      <path d="M12 9.5v11" />
      <Bloom x={12} y={6.6} className={petalClassName} />
    </CategoryIconBase>
  );
}

export function MedicalIcon({ petalClassName, ...props }: CategoryIconProps) {
  return (
    <CategoryIconBase {...props}>
      {/* rounded medical cross */}
      <path d="M10 8.5h4v4h4v4h-4v4h-4v-4H6v-4h4Z" />
      <Bloom x={12} y={5.8} className={petalClassName} />
    </CategoryIconBase>
  );
}

export function FoodIcon({ petalClassName, ...props }: CategoryIconProps) {
  return (
    <CategoryIconBase {...props}>
      {/* bowl with petals rising like steam */}
      <path d="M3 12.5h18a9 8 0 0 1-18 0Z" />
      <path d="M8.5 21h7" />
      <Bloom x={12} y={9.5} spread={35} className={petalClassName} />
    </CategoryIconBase>
  );
}

export function WomenIcon({ petalClassName, ...props }: CategoryIconProps) {
  return (
    <CategoryIconBase {...props}>
      <circle cx="12" cy="8" r="2.5" />
      {/* petal-shaped dress */}
      <path d="M12 11.5c2.8 0 4.8 4.2 5.2 9.5H6.8c.4-5.3 2.4-9.5 5.2-9.5Z" />
      <Bloom x={12} y={4.6} spread={50} className={petalClassName} />
    </CategoryIconBase>
  );
}

export function ChildrenIcon({ petalClassName, ...props }: CategoryIconProps) {
  return (
    <CategoryIconBase {...props}>
      {/* two children of different heights */}
      <circle cx="8" cy="9" r="2" />
      <path d="M8 12c-2 0-3.3 3.6-3.5 8.5h7C11.3 15.6 10 12 8 12Z" />
      <circle cx="16.5" cy="11.5" r="1.75" />
      <path d="M16.5 14.2c-1.7 0-2.8 2.8-3 6.3h6c-.2-3.5-1.3-6.3-3-6.3Z" />
      <Bloom x={12.25} y={5.2} spread={45} className={petalClassName} />
    </CategoryIconBase>
  );
}

export function ElderlyIcon({ petalClassName, ...props }: CategoryIconProps) {
  return (
    <CategoryIconBase {...props}>
      <circle cx="10" cy="6.5" r="2.25" />
      {/* stooped figure with a walking stick */}
      <path d="M10 10c-2 .8-3 3.4-3 6.5V21" />
      <path d="M10 10c1.3 1.6 1.8 3.5 1.8 5.8L13 21" />
      <path d="M10.5 12.5 15 14" />
      <path d="M15.5 13v8" />
      <Bloom x={17.5} y={8} spread={40} rotate={20} className={petalClassName} />
    </CategoryIconBase>
  );
}

export const CATEGORY_ICONS = {
  education: EducationIcon,
  medical: MedicalIcon,
  food: FoodIcon,
  women: WomenIcon,
  children: ChildrenIcon,
  elderly: ElderlyIcon,
} as const;

export type Category = keyof typeof CATEGORY_ICONS;
