import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef } from "react";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "w-full min-h-11 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-base outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100 sm:min-h-0 sm:text-sm",
          className
        )}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";

export const Select = forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => {
  return (
    <select
      ref={ref}
      className={cn(
        "w-full min-h-11 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-base outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100 sm:min-h-0 sm:text-sm",
        className
      )}
      {...props}
    />
  );
});

Select.displayName = "Select";

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        "w-full min-h-11 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-base outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100 sm:min-h-0 sm:text-sm",
        className
      )}
      {...props}
    />
  );
});

Textarea.displayName = "Textarea";
