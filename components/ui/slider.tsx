"use client";
import * as React from "react";
import * as RadixSlider from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

export interface SliderProps extends React.ComponentProps<typeof RadixSlider.Root> {}

const Slider = React.forwardRef<React.ElementRef<typeof RadixSlider.Root>, SliderProps>(
  ({ className, ...props }, ref) => (
    <RadixSlider.Root ref={ref} className={cn("relative flex w-full touch-none select-none items-center", className)} {...props}>
      <RadixSlider.Track className="relative h-1.5 w-full grow overflow-hidden rounded-full bg-muted">
        <RadixSlider.Range className="absolute h-full bg-primary" />
      </RadixSlider.Track>
      <RadixSlider.Thumb className="block h-4 w-4 rounded-full border border-primary-foreground bg-primary shadow-soft focus-visible:outline-none" />
    </RadixSlider.Root>
  ),
);

Slider.displayName = "Slider";

export { Slider };

