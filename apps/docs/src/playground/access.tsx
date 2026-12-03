"use client";
// The visitor's access for the playground (see gating.ts). The page stays static: after it
// loads, browsers with the signed-in hint cookie (set at sign-in, not secret) ask
// /api/account/access once; everyone else keeps NO_ACCESS without a request.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { PAID_PLANS } from "@/lib/plans";
import { NO_ACCESS, type Access } from "./gating";

const AccessContext = createContext<Access>(NO_ACCESS);

export const useAccess = () => useContext(AccessContext);

const HINT = /(?:^|;\s*)fk_signed_in=1(?:;|$)/;

export function AccessProvider({ children }: { children: ReactNode }) {
  const [access, setAccess] = useState<Access>(NO_ACCESS);
  useEffect(() => {
    // Without paid plans every item is free: there is nothing to unlock.
    if (!PAID_PLANS || !HINT.test(document.cookie)) return;
    const controller = new AbortController();
    fetch("/api/account/access", { signal: controller.signal, cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<Partial<Access>>) : null))
      .then((body) => {
        if (body) {
          setAccess({
            proComponents: body.proComponents === true,
            templates: body.templates === true,
          });
        }
      })
      .catch(() => {
        // Offline or aborted: stay locked.
      });
    return () => controller.abort();
  }, []);
  return <AccessContext value={access}>{children}</AccessContext>;
}
