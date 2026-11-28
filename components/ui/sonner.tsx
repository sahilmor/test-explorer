"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = (props: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position="top-center"
      icons={{ success: null, info: null, warning: null, error: null, loading: null }}
      toastOptions={{
        classNames: {
          toast: "!rounded-md !border !border-line !bg-surface !text-ink !shadow-md !font-sans",
          error: "!border-danger/40 !text-danger",
          success: "!border-brand/40",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
