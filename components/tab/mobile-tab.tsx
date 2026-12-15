"use client";

import { AppMobileTab, type AppMobileTabProps } from "./app-mobile-tab";

export type MobileNavProps = AppMobileTabProps;
export type MobileTabProps = AppMobileTabProps;

export function MobileTab(props: MobileTabProps) {
  return <AppMobileTab {...props} />;
}

export default function MobileNav(props: MobileNavProps) {
  return <AppMobileTab {...props} />;
}

export { MobileNavItem, type MobileNavItemProps } from "./mobile-nav-item";
