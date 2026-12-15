"use client";

import type { PackId } from "@/data/site";
import { Arrow } from "./ui";

export const PACK_EVENT = "phantom:pack";

/** Lleva al formulario con el pack ya elegido. */
export function PackLink({ pack, children, label, className = "btn btn--ink" }: { pack: PackId; children: string; label: string; className?: string }) {
  return (
    <a className={className} href="#formulario" aria-label={label} data-pack={pack} onClick={() => window.dispatchEvent(new CustomEvent<PackId>(PACK_EVENT, { detail: pack }))}>
      <span>{children}</span><Arrow />
    </a>
  );
}
