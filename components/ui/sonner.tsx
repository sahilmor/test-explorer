"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

// High-contrast deep-teal cards so a toast never blends into the header
const Toaster = (props: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="top-center"
      offset={{ top: 72 }}
      mobileOffset={{ top: 64, left: 16, right: 16 }}
      duration={5000}
      icons={{ success: null, info: null, warning: null, error: null, loading: null }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-center gap-3 rounded-lg border-l-4 border-marigold bg-deep px-4 py-3.5 font-sans text-[15px] font-medium leading-6 text-deep-ink shadow-[0_12px_32px_-8px_rgb(0_0_0/0.45)] sm:w-[380px]",
          success: "!border-brand",
          info: "!border-deep-ink/60",
          warning: "!border-marigold",
          error: "!border-white/70 !bg-danger !text-white",
          description: "mt-0.5 text-sm font-normal opacity-80",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
