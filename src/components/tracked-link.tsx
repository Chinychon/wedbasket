"use client";

import type { ReactNode } from "react";
import { track } from "./track";

/** An outbound link that records one analytics event when clicked. */
export function TrackedLink({
  href,
  event,
  props,
  className,
  title,
  children,
}: {
  href: string;
  event: string;
  props?: Record<string, string>;
  className?: string;
  title?: string;
  children: ReactNode;
}) {
  const external = /^https?:\/\//.test(href);
  return (
    <a
      className={className}
      title={title}
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      onClick={() => track(event, props)}
    >
      {children}
    </a>
  );
}
