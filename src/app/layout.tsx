import type { ReactNode } from "react";
import AgentNote from "@/components/AgentNote";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AgentNote />
        {children}
      </body>
    </html>
  );
}
