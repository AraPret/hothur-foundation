'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Bold, Heart, Italic, Underline } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import { Input } from '@/components/ui/input';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Label } from '@/components/ui/label';

const volunteerSchema = z.object({
  name: z.string().min(2, 'Please enter your name.'),
  email: z.email('Please enter a valid email address.'),
});

function Demo({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-eyebrow">{title}</p>
      <div className="flex flex-wrap items-start gap-3">{children}</div>
    </div>
  );
}

function VolunteerForm() {
  const form = useForm<z.infer<typeof volunteerSchema>>({
    resolver: zodResolver(volunteerSchema),
    defaultValues: { name: '', email: '' },
  });
  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit((v) => toast.success(`Thank you, ${v.name}!`))}
        className="flex w-full max-w-sm flex-col gap-4"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Your name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="you@example.com" {...field} />
              </FormControl>
              <FormDescription>
                We’ll only use it to contact you about volunteering.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="self-start">
          Submit (try empty)
        </Button>
      </form>
    </Form>
  );
}

/** Renders every shadcn component once. Used twice by the page: in a dark and a light Section. */
export function ShadcnShowcase({ scope }: { scope: string }) {
  const id = (s: string) => `${scope}-${s}`;
  return (
    <div className="grid gap-12 lg:grid-cols-2">
      <Demo title="Card · Badge · Avatar">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>Mid-day meals</CardTitle>
            <CardDescription>Feeding 1,200 children every school day.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback>HF</AvatarFallback>
            </Avatar>
            <Badge>Default</Badge>
            <Badge variant="green">Active</Badge>
          </CardContent>
          <CardFooter>
            <Button size="sm">Support</Button>
          </CardFooter>
        </Card>
      </Demo>

      <Demo title="Inputs">
        <div className="flex w-full max-w-sm flex-col gap-3">
          <Input aria-label="Email" placeholder="Email address" />
          <Input aria-label="Disabled" placeholder="Disabled" disabled />
          <Textarea aria-label="Message" placeholder="Your message" />
          <Select>
            <SelectTrigger aria-label="Cause" className="w-full">
              <SelectValue placeholder="Choose a cause" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="education">Education</SelectItem>
              <SelectItem value="medical">Medical</SelectItem>
              <SelectItem value="food">Food</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Demo>

      <Demo title="Checkbox · Radio · Toggle group">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Checkbox id={id('updates')} defaultChecked />
            <Label htmlFor={id('updates')}>Send me impact updates</Label>
          </div>
          <RadioGroup defaultValue="monthly" aria-label="Frequency">
            {['once', 'monthly'].map((v) => (
              <div key={v} className="flex items-center gap-2">
                <RadioGroupItem value={v} id={id(v)} />
                <Label htmlFor={id(v)} className="capitalize">
                  {v}
                </Label>
              </div>
            ))}
          </RadioGroup>
          <ToggleGroup type="multiple" variant="outline" aria-label="Text style">
            <ToggleGroupItem value="bold" aria-label="Bold">
              <Bold />
            </ToggleGroupItem>
            <ToggleGroupItem value="italic" aria-label="Italic">
              <Italic />
            </ToggleGroupItem>
            <ToggleGroupItem value="underline" aria-label="Underline">
              <Underline />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </Demo>

      <Demo title="Form (react-hook-form + zod)">
        <VolunteerForm />
      </Demo>

      <Demo title="Tabs">
        <Tabs defaultValue="mission" className="w-full max-w-sm">
          <TabsList>
            <TabsTrigger value="mission">Mission</TabsTrigger>
            <TabsTrigger value="vision">Vision</TabsTrigger>
          </TabsList>
          <TabsContent value="mission" className="pt-2 text-small text-fg-muted">
            Every hand lifts a life.
          </TabsContent>
          <TabsContent value="vision" className="pt-2 text-small text-fg-muted">
            A future where no one is left behind.
          </TabsContent>
        </Tabs>
      </Demo>

      <Demo title="Accordion">
        <Accordion type="single" collapsible className="w-full max-w-sm">
          <AccordionItem value="a">
            <AccordionTrigger>Is my donation tax-deductible?</AccordionTrigger>
            <AccordionContent>Placeholder answer for the design preview.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="b">
            <AccordionTrigger>How is the money used?</AccordionTrigger>
            <AccordionContent>Placeholder answer for the design preview.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </Demo>

      <Demo title="Overlays">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="secondary" size="sm">
              Dialog
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Confirm donation</DialogTitle>
              <DialogDescription>This is a design preview; nothing is charged.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="ghost">Cancel</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button>Confirm</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="secondary" size="sm">
              Sheet
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Menu</SheetTitle>
              <SheetDescription>Mobile navigation lives here.</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="secondary" size="sm">
              Drawer
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Quick donate</DrawerTitle>
              <DrawerDescription>Bottom drawer for mobile flows.</DrawerDescription>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button variant="secondary">Close</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="secondary" size="sm">
              Popover
            </Button>
          </PopoverTrigger>
          <PopoverContent className="text-small">Popover content.</PopoverContent>
        </Popover>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Like">
              <Heart />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Tooltip</TooltipContent>
        </Tooltip>
        <HoverCard>
          <HoverCardTrigger asChild>
            <Button variant="link" size="sm">
              Hover card
            </Button>
          </HoverCardTrigger>
          <HoverCardContent className="text-small">Founded to lift lives.</HoverCardContent>
        </HoverCard>
        <Button variant="secondary" size="sm" onClick={() => toast('Thank you for your support!')}>
          Toast
        </Button>
      </Demo>

      <Demo title="Command">
        <Command className="w-full max-w-sm rounded-card border">
          <CommandInput placeholder="Search programmes…" />
          <CommandList>
            <CommandEmpty>No results.</CommandEmpty>
            <CommandGroup heading="Programmes">
              <CommandItem>Education</CommandItem>
              <CommandItem>Medical camps</CommandItem>
              <CommandItem>Food relief</CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </Demo>

      <Demo title="Navigation menu">
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Programmes</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-56 gap-1 p-2">
                  {['Education', 'Healthcare', 'Food'].map((p) => (
                    <li key={p}>
                      <NavigationMenuLink href="#">{p}</NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink href="#">About</NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      </Demo>

      <Demo title="Pagination">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#">1</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#" isActive>
                2
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationEllipsis />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </Demo>

      <Demo title="Progress · Skeleton · Separator">
        <div className="flex w-full max-w-sm flex-col gap-4">
          <Progress value={62} aria-label="Fundraising progress" />
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
          <Separator />
        </div>
      </Demo>

      <Demo title="Scroll area">
        <ScrollArea className="h-36 w-full max-w-sm rounded-card border p-4">
          {Array.from({ length: 12 }, (_, i) => (
            <p key={i} className="py-1 text-small">
              Donor #{i + 1}
            </p>
          ))}
        </ScrollArea>
      </Demo>

      <Demo title="Carousel">
        <Carousel className="mx-12 w-full max-w-xs">
          <CarouselContent>
            {[1, 2, 3].map((n) => (
              <CarouselItem key={n}>
                <Card className="flex aspect-[4/3] items-center justify-center">
                  <span className="text-h2">{n}</span>
                </Card>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </Demo>
    </div>
  );
}
