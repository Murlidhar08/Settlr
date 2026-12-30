"use client";

import { Fragment, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { hasTranslationKey, tran } from "@/lib/languages/i18n";
import { toTitleCase } from "@/utility/common-function";

export interface HeaderBreadcrumbProps {
  customTitle?: string;
  className?: string;
}

interface BreadcrumbSegment {
  href: string;
  label: string;
  isLast: boolean;
}

export function HeaderBreadcrumb({
  customTitle,
  className,
}: HeaderBreadcrumbProps) {
  const pathname = usePathname();

  const items = useMemo<BreadcrumbSegment[]>(() => {
    if (!pathname || pathname === "/") {
      return [
        {
          href: "/dashboard",
          label: customTitle || tran("title.dashboard"),
          isLast: true,
        },
      ];
    }

    const segments = pathname.split("/").filter(Boolean);
    if (segments.length === 0) {
      return [
        {
          href: "/dashboard",
          label: customTitle || tran("title.dashboard"),
          isLast: true,
        },
      ];
    }

    return segments.map((seg, idx) => {
      const isLast = idx === segments.length - 1;
      const href = "/" + segments.slice(0, idx + 1).join("/");
      const slug = seg.replace(/-/g, "_").toLowerCase();

      let label = "";

      if (isLast && customTitle) {
        label = customTitle;
      } else if (hasTranslationKey(`title.${slug}`)) {
        label = tran(`title.${slug}`);
      } else if (hasTranslationKey(`nav.${slug}`)) {
        label = tran(`nav.${slug}`);
      } else {
        const isId =
          /^[0-9a-f]{8}-[0-9a-f]{4}/i.test(seg) ||
          /^c[a-z0-9]{20,}$/i.test(seg) ||
          /^\d+$/.test(seg) ||
          (seg.length > 18 && /\d/.test(seg));

        if (isId) {
          label =
            idx > 0 && segments[idx - 1] === "user"
              ? "User details"
              : "Details";
        } else {
          label = toTitleCase(seg.replace(/[-_]/g, " "));
        }
      }

      return {
        href,
        label,
        isLast,
      };
    });
  }, [pathname, customTitle]);

  return (
    <Breadcrumb className={className}>
      <BreadcrumbList className="flex items-center gap-2 text-sm text-muted-foreground flex-nowrap whitespace-nowrap overflow-x-auto no-scrollbar">
        {items.map((item, index) => (
          <Fragment key={item.href}>
            {index > 0 && (
              <BreadcrumbSeparator className="text-muted-foreground/60 shrink-0 [&>svg]:size-3.5" />
            )}
            <BreadcrumbItem className="shrink-0">
              {item.isLast ? (
                <BreadcrumbPage className="font-medium text-foreground truncate max-w-[160px] sm:max-w-[280px]">
                  {item.label}
                </BreadcrumbPage>
              ) : (
                <BreadcrumbLink
                  render={
                    <Link
                      href={item.href as any}
                      className="font-normal text-muted-foreground hover:text-foreground transition-colors duration-150 truncate max-w-[120px] sm:max-w-[192px]"
                    >
                      {item.label}
                    </Link>
                  }
                />
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
