"use client";

import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import { useMemo, type ReactNode } from "react";
import { CONVEX_URL } from "@/lib/convex-url";

export function Providers({ children }: { children: ReactNode }) {
  const client = useMemo(
    () =>
      new ConvexReactClient(CONVEX_URL, {
        logger: {
          log: () => undefined,
          warn: (...args: unknown[]) => console.warn(...args),
          error: (...args: unknown[]) => console.error(...args),
          logVerbose: () => undefined,
        },
      }),
    [],
  );
  return <ConvexAuthProvider client={client}>{children}</ConvexAuthProvider>;
}
