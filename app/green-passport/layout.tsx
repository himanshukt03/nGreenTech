import type { ReactNode } from "react"
import { Toaster } from "sonner"

export default function GreenPassportLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Toaster position="bottom-right" richColors closeButton />
    </>
  )
}
