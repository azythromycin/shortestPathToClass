import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ASU Shortest Path Finder',
  description: 'Find the shortest path between locations on ASU campuses using Dijkstra\'s algorithm',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

