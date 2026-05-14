"use client"

import { ReactNode } from "react"

interface MobileFrameProps {
  children: ReactNode
}

export function MobileFrame({ children }: MobileFrameProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted p-4">
      <div className="relative mx-auto w-full max-w-[375px] overflow-hidden rounded-[3rem] border-[8px] border-secondary bg-background shadow-2xl">
        {/* Phone Notch */}
        <div className="absolute left-1/2 top-0 z-50 h-6 w-28 -translate-x-1/2 rounded-b-2xl bg-secondary" />
        
        {/* Phone Screen */}
        <div className="h-[812px]">
          {children}
        </div>
        
        {/* Home Indicator */}
        <div className="absolute bottom-2 left-1/2 h-1 w-32 -translate-x-1/2 rounded-full bg-muted-foreground/30" />
      </div>
    </div>
  )
}
