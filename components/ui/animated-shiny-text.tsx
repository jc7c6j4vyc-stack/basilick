import { type ComponentPropsWithoutRef, type CSSProperties, type FC } from "react"

import { cn } from "@/lib/utils"

export interface AnimatedShinyTextProps extends ComponentPropsWithoutRef<"span"> {
  shimmerWidth?: number
}

// Versión de magicui adaptada a Tailwind 3: la animación "shiny-text" vive en tailwind.config.ts.
export const AnimatedShinyText: FC<AnimatedShinyTextProps> = ({
  children,
  className,
  shimmerWidth = 100,
  style,
  ...props
}) => {
  return (
    <span
      style={
        {
          "--shiny-width": `${shimmerWidth}px`,
          backgroundImage:
            "linear-gradient(to right, transparent, rgba(255,255,255,0.9) 50%, transparent)",
          backgroundSize: "var(--shiny-width) 100%",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "0 0",
          ...style,
        } as CSSProperties
      }
      className={cn("animate-shiny-text bg-clip-text text-neutral-400/70", className)}
      {...props}
    >
      {children}
    </span>
  )
}
