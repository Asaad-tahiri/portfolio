import { cn } from "@/lib/utils";
import { type HTMLAttributes, forwardRef } from "react";

interface SectionProps extends HTMLAttributes<HTMLElement> {
  title?: string;
  subtitle?: string;
}

export const Section = forwardRef<HTMLElement, SectionProps>(
  ({ className, title, subtitle, children, ...props }, ref) => {
    return (
      <section
        ref={ref}
        className={cn("py-16", className)}
        {...props}
      >
        {(title || subtitle) && (
          <div className="mb-10">
            {title && (
              <h2 className="text-3xl font-bold text-gray-900">{title}</h2>
            )}
            {subtitle && (
              <p className="mt-2 text-lg text-gray-600">{subtitle}</p>
            )}
          </div>
        )}
        {children}
      </section>
    );
  },
);

Section.displayName = "Section";
