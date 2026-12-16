"use client";

import { AppMobileTab, type AppMobileTabProps } from "./app-mobile-tab";

export type MobileNavProps = AppMobileTabProps;

export default function MobileNav(props: MobileNavProps) {
  return <AppMobileTab {...props} />;
}

export { MobileNavItem, type MobileNavItemProps } from "./mobile-nav-item";

