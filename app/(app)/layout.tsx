import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

// Lib
import { getUserSession } from "@/lib/auth/auth";
import { getAuthenticatedRedirectPath } from "@/lib/auth/redirect";
import { DEFAULT_CONFIG } from "@/lib/config/repo";
import { setActiveLanguage } from "@/lib/languages/i18n";
import { isSetupRequired } from "@/lib/setup";
import { getDefaultConfig, getUserConfig } from "@/lib/user-config";

// Components
import { AppContentScrollArea } from "@/components/app-content-scroll-area";
import { AppHeader, HeaderProvider } from "@/components/header";
import { LayoutTransitions } from "@/components/layout/layout-transitions";
import { NavBar } from "@/components/navbar/nav-bar";
import { SidebarProvider } from "@/components/providers";
import { UserConfigProvider } from "@/components/providers/user-config-provider";
import { AppMobileTab } from "@/components/tab";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // 1. Ensure initial instance setup is completed
  if (await isSetupRequired()) {
    redirect("/setup");
  }

  // 2. Enforce authenticated session and account status rules
  const session = await getUserSession();
  const statusRedirect = getAuthenticatedRedirectPath(session.user);
  if (statusRedirect !== "/dashboard") {
    redirect(statusRedirect as any);
  }

  // 3. Load and apply user localization & formatting preferences
  const userConfig = (await getUserConfig()) ?? getDefaultConfig();
  if (userConfig?.language) {
    setActiveLanguage(userConfig.language);
  }

  return (
    <UserConfigProvider config={userConfig}>
      <HeaderProvider>
        <SidebarProvider>
          <div className="h-dvh dark:bg-background text-foreground overflow-hidden">
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:shadow-md focus:outline-none"
            >
              Skip to main content
            </a>
            <div className="flex h-full">
              {/* Desktop Navigation Sidebar */}
              <NavBar />

              {/* Main Workspace Area */}
              <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Persistent Top Header */}
                <AppHeader />

                {/* Scrollable Center Content Area */}
                <AppContentScrollArea>
                  <LayoutTransitions>
                    {children}
                  </LayoutTransitions>
                </AppContentScrollArea>
              </div>
            </div>

            {/* Persistent Mobile Bottom Navigation */}
            {DEFAULT_CONFIG.BOTTOM_NAV && <AppMobileTab />}
          </div>
        </SidebarProvider>
      </HeaderProvider>
    </UserConfigProvider>
  );
}
