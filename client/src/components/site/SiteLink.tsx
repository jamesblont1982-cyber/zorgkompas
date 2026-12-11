import React, { type ComponentPropsWithoutRef } from "react";
import { Link, useLocation } from "wouter";
import { canNavigateInPlace, navigateWithinSite } from "../../lib/site-navigation";

type Props = ComponentPropsWithoutRef<"a"> & { href: string };

export function SiteLink({ href, onClick, ...props }: Props) {
  const [, navigate] = useLocation();
  return (
    <Link
      {...props}
      href={href}
      onClick={event => {
        onClick?.(event);
        if (!href.startsWith("/") || href.startsWith("//") ||
            !href.includes("#") || !canNavigateInPlace(event)) return;
        event.preventDefault();
        navigateWithinSite(href, navigate);
      }}
    />
  );
}
