import { Zen_Dots } from 'next/font/google';
import type { Metadata } from 'next'
import { ThemeProvider } from "next-themes"
import { SettingsProvider } from '@/hooks/use-settings';
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"
import ScreenTooSmall from "@/app/screen-too-small"
import "./globals.css"

const zenDots = Zen_Dots({
  weight: '400'
})

export const metadata: Metadata = {
  title: 'PySplanner - Visualizer',
  description: 'Web interface for creating splans and running them on robots',
  // Credit to https://github.com/career-ops-hq/career-ops/pull/9668 for the dark reader fix
  other: { "darkreader-lock": "1" }
}

export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return (
    <html lang="en" suppressHydrationWarning className={zenDots.className}>
      <body>
        <ThemeProvider attribute="class" forcedTheme="dark">
          <div className="md:hidden flex flex-col h-screen w-screen background-gradient overflow-hidden overflow-y-auto relative">
            <ScreenTooSmall />
          </div>
          <div className="hidden md:flex flex-col h-screen w-screen bg-background overflow-hidden overflow-y-auto relative">
            <SettingsProvider>
              <TooltipProvider>
                {children}
              </TooltipProvider>
            </SettingsProvider>
          </div>
          <Toaster richColors position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  )
}