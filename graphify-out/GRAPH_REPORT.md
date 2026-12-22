# Graph Report - next-auth-template  (2026-12-22)

## Corpus Check
- Large corpus: 503 files · ~129,727 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 1932 nodes · 5856 edges · 110 communities (93 shown, 17 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 33 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Settings View & Skeletons
- Architecture & Agent Docs
- App Config Admin Backend
- Admin & User Actions
- User Detail & Role Badges
- Dashboard & Settings Cards
- Storage & Document Management
- Navigation & Tab Bar
- Passkey & Confirm Provider
- App Header & Breadcrumbs
- UI Alert & Input Primitives
- Docker Compose (No DB)
- Auth Status & Recovery Pages
- Package Dev Dependencies
- GitHub Actions CI Workflow
- Storage Actions & Index Exports
- API Handlers & File Route
- Admin Analytics & KPI Charts
- System Update & Discord Auth
- Runtime Config & Turnstile
- Package Runtime Dependencies
- Error Route & Icon Generation
- Email & Dashboard Interactions
- Admin Dashboard Hooks & Actions
- User Creation Form & Page
- Admin Stats & User Cards
- Session Management Views
- Account Delete & Password Reset
- App Settings Form & Test Mail
- Account Deletion & Dropdown UI
- Shadcn Component Config
- Initial Admin Setup Flow
- Root Layout & Meta Tags
- TypeScript Compiler Config
- Dashboard Page & Card UI
- Two-Factor Auth Setup UI
- NPM Package Scripts
- Workbox Caching Runtime
- OAuth Account Linking View
- Workbox Service Worker Core
- Danger Zone Account Deletion
- Session Card & Date Utilities
- Auth Entry Pages
- Multi-Step Signup Form
- User Settings Queries & Actions
- Admin Nav Bar & User List
- User Config Context Provider
- Storage Tree View UI
- Action Handler & App Errors
- App Updater & Semver Check
- Workbox Module Helpers A
- Workbox Route Handler
- Workbox Fetch & Cache Strategy
- Route Loading Skeletons
- User Management Hook & Types
- Login, Passkey & TOTP Forms
- App Tabs & Drag Scroll
- Currency & Number Formatters
- Password Reset CLI Script
- Auth Layout & Build Version
- Better Auth Server & Route
- Appearance & Theme Settings
- General Settings Options
- Profile Details View
- Signup Policy Acceptance UI
- Postgres Service (Dev Compose)
- Postgres Service (Prod Compose)
- Maskable Icon Generator Script
- App Layout & Sidebar Provider
- Query Provider & Identity Sync
- Security Proxy & CSP Headers
- Admin User Tab & Skeleton
- Admin Access Guard & Layout
- App Build Service (Dev Compose)
- i18n Translations & Enums
- Docker Compose Root (Prod)
- Docker Compose Root (Dev)
- Auth & App Constants
- Next.js & PWA Config
- App Service (Prod Compose)
- Prod Healthcheck Config
- Dev Healthcheck Config
- App Config Registry Hook
- Workbox Precache Helpers
- Workbox Module Helpers B
- Prod Service Dependencies
- Prod App Auth Environment
- Dev Service Dependencies
- Dev App Auth Environment
- Dev Prisma Studio Environment
- Dev Prisma Studio Service
- Prod Prisma Studio Environment
- Prod Prisma Studio Service
- ESLint Configuration
- Package Allowed Scripts
- Package Dependency Overrides
- Terms of Service Routes
- Database Backup Script
- PostCSS Configuration
- Database Restore Script
- DB Restore URL Script
- Icon Generation Shell Script
- Docker Bootstrap Script
- Docker Dev Shell Script
- Docker Release Shell Script
- App Update Shell Script
- Better Auth Client Helpers

## God Nodes (most connected - your core abstractions)
1. `cn()` - 189 edges
2. `Button()` - 121 edges
3. `lucide-react` - 98 edges
4. `react` - 98 edges
5. `next` - 93 edges
6. `tran()` - 87 edges
7. `framer-motion` - 54 edges
8. `Input()` - 49 edges
9. `Skeleton()` - 37 edges
10. `toast` - 37 edges

## Surprising Connections (you probably didn't know these)
- `Template Upstream Sync Workflow (npm run sync-template)` --semantically_similar_to--> `Manual Upstream Template Sync Commands`  [INFERRED] [semantically similar]
  README.md → resources/helpfile.md
- `Docker Deployment Configurations (Full Stack, External DB, Dev)` --semantically_similar_to--> `Docker Compose Build & Release Commands`  [INFERRED] [semantically similar]
  README.md → resources/helpfile.md
- `onSubmit()` --calls--> `tran()`  [EXTRACTED]
  app/(app)/admin/settings/components/app-settings-form.tsx → lib/languages/i18n.ts
- `handleSendTestEmail()` --calls--> `tran()`  [EXTRACTED]
  app/(app)/admin/settings/components/send-mail.tsx → lib/languages/i18n.ts
- `handleDownload()` --calls--> `getFileUrl()`  [EXTRACTED]
  app/(app)/admin/user/components/document-tab.tsx → lib/utils/file.ts

## Import Cycles
- 3-file cycle: `lib/auth/auth.ts -> lib/nodemailer.ts -> lib/auth/guard.ts -> lib/auth/auth.ts`

## Hyperedges (group relationships)
- **5-Step Feature Implementation Blueprint** — agents_blueprint_types, agents_blueprint_server_action, agents_blueprint_query_hooks, agents_blueprint_business_hook, agents_blueprint_presentation_ui [EXTRACTED 1.00]
- **Enterprise Defense-in-Depth Security Controls** — architecture_better_auth_origin_enforcement, architecture_edge_proxy_protection, architecture_path_traversal_defense [EXTRACTED 1.00]
- **Complete Better Auth Authentication Capabilities** — readme_auth_email_password, readme_auth_password_reset, readme_auth_social_oauth, readme_auth_passkeys_webauthn, readme_auth_two_factor, readme_auth_multi_session, readme_auth_bot_and_breach_protection, readme_auth_account_deletion [EXTRACTED 1.00]

## Communities (110 total, 17 thin omitted)

### Community 0 - "Settings View & Skeletons"
Cohesion: 0.06
Nodes (46): checkContactNoUnique(), AdminDashboardSkeleton(), onSubmit(), SettingsSkeleton(), SettingsView(), DangerLoading(), LinkAccountSkeleton(), LinkAccountLoading() (+38 more)

### Community 1 - "Architecture & Agent Docs"
Cohesion: 0.06
Nodes (52): Feature Blueprint Step 4: Custom Business Logic Hook (hooks/use-<feature>-management.ts), Feature Blueprint Step 5: Presentation UI (components/<feature>/), Feature Blueprint Step 3: Query Keys & Hooks (hooks/queries/<feature>.ts), Feature Blueprint Step 2: Server Action (actions/<feature>.actions.ts), Feature Blueprint Step 1: Types (types/<feature>.ts), AGENTS.md (AI Agent Development Guidelines), Server Actions Layer (actions/), Next.js App Router Layer (app/) (+44 more)

### Community 2 - "App Config Admin Backend"
Cohesion: 0.07
Nodes (47): getAdminUsers(), appConfigEntrySchema, appConfigSchema, deleteAppConfigEntry(), getAdminAppConfig(), normalizeStringValue(), preserveSecret(), revalidateConfigPaths() (+39 more)

### Community 3 - "Admin & User Actions"
Cohesion: 0.11
Nodes (45): comprehensiveDeleteUser(), updateUserStatus(), adminCreateUserSchema, adminUpdateUserSchema, ALLOWED_DOCUMENT_EXTENSIONS, ALLOWED_IMAGE_EXTENSIONS, checkUsernameUnique(), createUser() (+37 more)

### Community 4 - "User Detail & Role Badges"
Cohesion: 0.06
Nodes (41): getRoleBadges(), GeneralTab(), GeneralTabProps, InfoItem(), DocumentTab, UserDetailsPage(), metadata, PrivacyPolicyPage() (+33 more)

### Community 5 - "Dashboard & Settings Cards"
Cohesion: 0.13
Nodes (31): ActiveSessionsCard(), parseDevice(), RecentSignupsCard(), SettingsUserCard(), SettingsUserCardProps, DangerAccountCard(), DangerAccountCardProps, ProfileCard() (+23 more)

### Community 6 - "Storage & Document Management"
Cohesion: 0.12
Nodes (26): StorageRenameDialog(), StorageRenameDialogProps, DocumentTab(), handleDownload(), DocumentTabProps, UserRoleModal(), UserRoleModalProps, statusItems (+18 more)

### Community 7 - "Navigation & Tab Bar"
Cohesion: 0.10
Nodes (33): MobileBottomNav(), MobileBottomNavProps, NAV_SPRING, NavBar(), TabItem, useNavItems(), defaultContext, SidebarContext (+25 more)

### Community 8 - "Passkey & Confirm Provider"
Cohesion: 0.14
Nodes (27): itemVariants, PasskeyTab(), ConfirmContext, ConfirmContextType, ConfirmOptions, ConfirmProvider(), parseFormattedText(), AppProviders() (+19 more)

### Community 9 - "App Header & Breadcrumbs"
Cohesion: 0.13
Nodes (34): AppHeader(), AppHeaderProps, BreadcrumbSegment, HeaderBreadcrumb(), HeaderBreadcrumbProps, getHeaderConfigForPath(), HeaderConfig, HeaderMenuItem (+26 more)

### Community 10 - "UI Alert & Input Primitives"
Cohesion: 0.09
Nodes (31): Alert(), AlertAction(), AlertDescription(), AlertTitle(), alertVariants, AlertDialogMedia(), InputGroup(), InputGroupAddon() (+23 more)

### Community 11 - "Docker Compose (No DB)"
Cohesion: 0.05
Nodes (40): condition, container_name, environment, healthcheck, image, networks, ports, restart (+32 more)

### Community 12 - "Auth Status & Recovery Pages"
Cohesion: 0.19
Nodes (21): FooterButtonsProp, AuthHeroCopy, AuthLayoutProps, THEME_STYLES, fadeInUp, fadeTransition, floatAnimate, floatTransition (+13 more)

### Community 13 - "Package Dev Dependencies"
Cohesion: 0.07
Nodes (38): devDependencies, cross-env@^10.1.0, @eslint/compat@^2.1.1, eslint-config-next@^16.4.6, pg@^8.23.1, @prisma/adapter-pg@^7.10.1, @prisma/client@^7.10.1, tailwindcss@^4.3.5 (+30 more)

### Community 14 - "GitHub Actions CI Workflow"
Cohesion: 0.05
Nodes (37): name, runs-on, steps, default, description, required, type, env (+29 more)

### Community 15 - "Storage Actions & Index Exports"
Cohesion: 0.12
Nodes (24): deleteStorageItem(), getStorageItems(), moveStorageItem(), renameStorageItem(), confirmDeleteAccountWithToken(), QUERY_KEYS, QueryKeys, useDeleteStorageItem() (+16 more)

### Community 16 - "API Handlers & File Route"
Cohesion: 0.11
Nodes (19): CONTENT_TYPE_MAP, GET(), PREVIEWABLE_EXTENSIONS, GET(), ApiHandlerContext, ApiHandlerOptions, createApiHandler(), apiError() (+11 more)

### Community 17 - "Admin Analytics & KPI Charts"
Cohesion: 0.10
Nodes (28): ActiveSessionsCardProps, AdminDashboardContent(), GrowthChart(), GrowthChartProps, KpiCardItem, KpiCards(), KpiCardsProps, PendingApprovalsAlert() (+20 more)

### Community 18 - "System Update & Discord Auth"
Cohesion: 0.14
Nodes (24): SystemUpdateCard(), ErrorContent(), ErrorPage(), DiscordAuth(), handleDiscordLogin(), EmailAuth(), FacebookAuth(), handleFacebookLogin() (+16 more)

### Community 19 - "Runtime Config & Turnstile"
Cohesion: 0.08
Nodes (27): dynamic, GET(), revalidate, dynamic, revalidate, TurnstileWidget, TurnstileWidgetProps, TurnstileContext (+19 more)

### Community 20 - "Package Runtime Dependencies"
Cohesion: 0.07
Nodes (29): dependencies, @base-ui/react@^1.9.0, better-auth@^1.7.30, @better-auth/passkey@^1.7.30, @better-auth/prisma-adapter@^1.7.30, class-variance-authority@^0.7.1, date-fns@^4.4.0, dotenv@^18.0.10 (+21 more)

### Community 21 - "Error Route & Icon Generation"
Cohesion: 0.18
Nodes (15): ACCENT_PALETTES, GET(), getAppLogoBase64(), parseDimensions(), runtime, envServer, APP, getDeleteAccountEmailHtml() (+7 more)

### Community 22 - "Email & Dashboard Interactions"
Cohesion: 0.11
Nodes (18): SendMailProps, DashboardInteractions(), SignOutView(), handleSignOutAll(), SignOutPage(), useConfirm(), signOutAllAccounts(), ActiveToastEntry (+10 more)

### Community 23 - "Admin Dashboard Hooks & Actions"
Cohesion: 0.17
Nodes (15): adminRevokeSession(), checkSystemUpdateAction(), getAdminDashboardSummary(), triggerSystemUpdateAction(), useAdminDashboard(), useAdminDashboardUpdateStatus(), useAdminRevokeSession(), useSystemUpdateStatus() (+7 more)

### Community 24 - "User Creation Form & Page"
Cohesion: 0.16
Nodes (15): UserAddPage(), UserForm(), UserFormProps, UserFormValues, userSchema, UserEditPage(), SettingsGeneralSection(), SelectItem() (+7 more)

### Community 25 - "Admin Stats & User Cards"
Cohesion: 0.15
Nodes (21): AdminStats(), AdminStatsProps, User, UserCard(), banUser(), deleteUser(), handleAction(), impersonateUser() (+13 more)

### Community 26 - "Session Management Views"
Cohesion: 0.16
Nodes (12): SessionModalBody(), SessionModalBodyProps, SessionManagementView(), SessionManagementPage(), BetterAuthActionButton(), ImpersonationIndicator(), containerVariants, authClient (+4 more)

### Community 27 - "Account Delete & Password Reset"
Cohesion: 0.09
Nodes (15): ConfirmDeleteAccountContent(), ConfirmDeleteAccountPage(), ForgotPasswordPage(), ResetPasswordForm(), ResetPasswordPage(), BannedAccountContent(), BannedAccountPage(), ExpiredTokenPage() (+7 more)

### Community 28 - "App Settings Form & Test Mail"
Cohesion: 0.16
Nodes (18): AppConfigValues, AppSettingsForm(), onSubmit(), ConfigCard(), createAppConfigSchema(), SendMail(), handleSendTestEmail(), AdminSettingsPage() (+10 more)

### Community 29 - "Account Deletion & Dropdown UI"
Cohesion: 0.16
Nodes (16): deleteUserAccount(), handleSignOutSingle(), DropdownMenuCheckboxItem(), DropdownMenuGroup(), DropdownMenuLabel(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuShortcut() (+8 more)

### Community 30 - "Shadcn Component Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 31 - "Initial Admin Setup Flow"
Cohesion: 0.19
Nodes (14): setupAdmin(), setupSchema, SetupForm(), handleSubmit(), dynamic, SetupPage(), dynamic, Home() (+6 more)

### Community 32 - "Root Layout & Meta Tags"
Cohesion: 0.14
Nodes (14): geistMono, metadata, nunitoSans, RootLayout(), viewport, AppIconsMetaTags(), PwaPinchZoomPreventer(), Toaster() (+6 more)

### Community 33 - "TypeScript Compiler Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 34 - "Dashboard Page & Card UI"
Cohesion: 0.22
Nodes (14): Page(), Card(), CardAction(), CardContent(), CardDescription(), CardFooter(), CardHeader(), CardTitle() (+6 more)

### Community 35 - "Two-Factor Auth Setup UI"
Cohesion: 0.14
Nodes (12): itemVariants, PasswordForm, passwordSchema, QRCode, QRCodeVerify(), TokenForm, tokenSchema, TwoFactorAuth() (+4 more)

### Community 36 - "NPM Package Scripts"
Cohesion: 0.11
Nodes (18): scripts, analyze, auth:generate, build, clean:dev, db:deploy, db:generate, db:studio (+10 more)

### Community 38 - "OAuth Account Linking View"
Cohesion: 0.20
Nodes (10): Account, AccountCard(), LinkAccountView(), LinkAccountPage(), DiscordIcon(), FacebookIcon(), GoogleIcon(), SUPPORTED_OAUTH_PROVIDER_DETAILS (+2 more)

### Community 39 - "Workbox Service Worker Core"
Cohesion: 0.18
Nodes (10): b(), constructor(), deleteCacheAndMetadata(), F, get(), j(), k(), O() (+2 more)

### Community 40 - "Danger Zone Account Deletion"
Cohesion: 0.22
Nodes (9): DangerDestructionCard(), DangerDestructionCardProps, DangerEmailBanner(), DangerEmailBannerProps, DangerSkeleton(), DangerView(), DangerPage(), LegalPageLayoutProps (+1 more)

### Community 41 - "Session Card & Date Utilities"
Cohesion: 0.24
Nodes (11): SessionCard(), format(), getTime(), useUserConfig(), DateTimeProps, FormattedDate(), FormattedDateTime(), FormattedTime() (+3 more)

### Community 42 - "Auth Entry Pages"
Cohesion: 0.29
Nodes (12): LoginPage(), LoginPageProps, SignupPage(), SignupPageProps, TwoFactorPage(), TwoFactorPageProps, getServerSession(), AuthRedirectUser (+4 more)

### Community 43 - "Multi-Step Signup Form"
Cohesion: 0.19
Nodes (11): SignupDetailsStep(), SignupDetailsStepProps, SignupForm(), handleContinueToPolicy(), handleSubmit(), validateDetails(), SignupFormProps, SignupStep (+3 more)

### Community 44 - "User Settings Queries & Actions"
Cohesion: 0.26
Nodes (12): getEnabledOAuthProviders(), getListSessions(), getListUserAccounts(), getUserSettings(), upsertUserSettings(), useEnabledOAuthProviders(), useListSessions(), useUpsertUserSettings() (+4 more)

### Community 45 - "Admin Nav Bar & User List"
Cohesion: 0.30
Nodes (13): AdminNavBar(), AdminNavItem, NAV_SPRING, navItems, getStatusDotColor(), getStatusTextColor(), UserList(), AppHeaderContent() (+5 more)

### Community 46 - "User Config Context Provider"
Cohesion: 0.20
Nodes (11): THEME_MAP, UserConfigContext, UserConfigProvider(), updateConfig(), UserConfigProviderProps, UserSettingsContextValue, getActiveLanguage(), setActiveLanguage() (+3 more)

### Community 47 - "Storage Tree View UI"
Cohesion: 0.26
Nodes (9): StorageItemNode(), StorageItemNodeProps, StorageTreeView(), StorageTreeViewProps, StorageView(), AdminStoragePage(), UseStorageItemOptions, StorageItem (+1 more)

### Community 48 - "Action Handler & App Errors"
Cohesion: 0.22
Nodes (7): ActionResult, AppError, BadRequestError, getErrorMessage(), normalizeError(), StandardErrorResponse, getErrorMsg()

### Community 49 - "App Updater & Semver Check"
Cohesion: 0.22
Nodes (12): BRANCH, DEFAULT_REPO, checkDockerHubUpdate(), checkForUpdates(), compareSemver(), getLocalPackageVersion(), normalizeDockerImage(), normalizeRepo() (+4 more)

### Community 50 - "Workbox Module Helpers A"
Cohesion: 0.22
Nodes (6): et, h(), i, r, st(), U()

### Community 51 - "Workbox Route Handler"
Cohesion: 0.18
Nodes (3): G, V(), Z

### Community 53 - "Route Loading Skeletons"
Cohesion: 0.28
Nodes (7): AdminLoading(), Loading(), GenericLoading(), Loading(), Loading(), LoadingScreen(), MESSAGES

### Community 54 - "User Management Hook & Types"
Cohesion: 0.22
Nodes (6): SessionCardProps, UseUserManagementReturn, DeviceAccountItem, UserSettingsInput, UserListItem, UserStats

### Community 55 - "Login, Passkey & TOTP Forms"
Cohesion: 0.22
Nodes (11): handleEmailLogin(), handlePasskeySignIn(), BackupCodeFormValues, BackupCodeTab(), onSubmit(), TotpForm(), onSubmit(), TotpFormValues (+3 more)

### Community 56 - "App Tabs & Drag Scroll"
Cohesion: 0.27
Nodes (7): AppTabs(), SPRING_TRANSITION, Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger()

### Community 57 - "Currency & Number Formatters"
Cohesion: 0.35
Nodes (9): DashboardClient(), DashboardClientProps, clientPreferences, formatAmount(), formatUserCurrency(), formatUserNumber(), getActivePreferences(), getCurrencySymbol() (+1 more)

### Community 58 - "Password Reset CLI Script"
Cohesion: 0.18
Nodes (8): { Client }, crypto, dotenv, envFiles, fs, generatePassword(), main(), path

### Community 59 - "Auth Layout & Build Version"
Cohesion: 0.35
Nodes (8): getAppVersion(), AuthLayout(), dynamic, dynamic, WelcomePage(), BuildVersion(), TurnstileProvider(), ThemeToggle()

### Community 60 - "Better Auth Server & Route"
Cohesion: 0.25
Nodes (8): GET, POST, auth, Auth, enforceAdminTargetInvariants(), FORBIDDEN_SELF_UPDATE_FIELDS, isValidUserImage(), getPasswordResetSuccessEmailHtml()

### Community 61 - "Appearance & Theme Settings"
Cohesion: 0.33
Nodes (7): SettingsAppearanceSection(), handleThemeChange(), SettingsAppearanceSectionProps, THEME_MODES, SettingsRow(), SettingsSection(), SettingsSecuritySection()

### Community 62 - "General Settings Options"
Cohesion: 0.27
Nodes (8): SettingsGeneralSectionProps, currencyItems, dateFormatItems, emailVerifiedOptions, languageItems, localeItems, timeFormatItems, userDocumentTypeItems

### Community 63 - "Profile Details View"
Cohesion: 0.31
Nodes (6): DetailRow(), ProfileDetailsList(), ProfileDetailsListProps, ProfileSkeleton(), ProfileView(), ProfilePage()

### Community 64 - "Signup Policy Acceptance UI"
Cohesion: 0.42
Nodes (7): SignupPolicyStep(), SignupPolicyStepProps, LegalSection, ScrollablePolicyAcceptance(), ScrollablePolicyAcceptanceProps, Checkbox(), Label()

### Community 65 - "Postgres Service (Dev Compose)"
Cohesion: 0.18
Nodes (11): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, container_name, environment, hostname, image, networks (+3 more)

### Community 66 - "Postgres Service (Prod Compose)"
Cohesion: 0.18
Nodes (11): POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, container_name, environment, hostname, image, networks (+3 more)

### Community 67 - "Maskable Icon Generator Script"
Cohesion: 0.18
Nodes (8): jimp@^2.3.1, jimp, fs, generate(), outputDir, path, sizes, sourcePath

### Community 68 - "App Layout & Sidebar Provider"
Cohesion: 0.40
Nodes (7): AppLayout(), dynamic, AppContentScrollArea(), LayoutTransitions(), SidebarProvider(), getDefaultConfig(), getUserConfig()

### Community 69 - "Query Provider & Identity Sync"
Cohesion: 0.31
Nodes (7): QueryProvider(), AUTH_CHANNEL_NAME, AUTH_STORAGE_KEY, getTabId(), Window, @tanstack/react-query@^5.108.7, @tanstack/react-query

### Community 70 - "Security Proxy & CSP Headers"
Cohesion: 0.29
Nodes (9): config, CSP_POLICY, isValidOrigin(), matchesAllowed(), middleware, normalizeHttpOrigin(), proxy(), SECURITY_HEADERS (+1 more)

### Community 71 - "Admin User Tab & Skeleton"
Cohesion: 0.36
Nodes (6): AdminSkeleton(), UserManagementPage(), UserTab(), UserTabProps, FooterButtons(), useUserManagement()

### Community 72 - "Admin Access Guard & Layout"
Cohesion: 0.53
Nodes (5): Restricted(), AdminLayout(), AdminPage(), getUserSession(), hasAnyRole()

### Community 73 - "App Build Service (Dev Compose)"
Cohesion: 0.22
Nodes (9): build, container_name, env_file, networks, ports, restart, volumes, context (+1 more)

### Community 74 - "i18n Translations & Enums"
Cohesion: 0.25
Nodes (5): Language, resolveKey(), t(), translations, periodItems

### Community 75 - "Docker Compose Root (Prod)"
Cohesion: 0.25
Nodes (7): networks, prisma-network, name, services, volumes, postgres_data, uploads_data

### Community 76 - "Docker Compose Root (Dev)"
Cohesion: 0.25
Nodes (7): networks, prisma-network, name, services, volumes, postgres_data, uploads_data

### Community 77 - "Auth & App Constants"
Cohesion: 0.29
Nodes (5): API_PAGINATION, CURRENCY_SYMBOLS, DEFAULT_USER_SETTINGS, FILE_UPLOAD_LIMITS, MAX_ACCOUNTS

### Community 78 - "Next.js & PWA Config"
Cohesion: 0.25
Nodes (7): nextConfig, withBundleAnalyzer, withPWAConfig, @ducanh2912/next-pwa@^10.2.9, @next/bundle-analyzer@^16.5.2, @ducanh2912/next-pwa, @next/bundle-analyzer

### Community 79 - "App Service (Prod Compose)"
Cohesion: 0.29
Nodes (7): container_name, image, networks, ports, restart, volumes, app

### Community 80 - "Prod Healthcheck Config"
Cohesion: 0.43
Nodes (7): healthcheck, interval, retries, start_period, test, timeout, healthcheck

### Community 81 - "Dev Healthcheck Config"
Cohesion: 0.43
Nodes (7): healthcheck, interval, retries, start_period, test, timeout, healthcheck

### Community 82 - "App Config Registry Hook"
Cohesion: 0.38
Nodes (4): useAppConfigRegistry(), cancelEditing(), handleDeleteEntry(), handleSaveEdit()

### Community 83 - "Workbox Precache Helpers"
Cohesion: 0.33
Nodes (3): s, X(), z()

### Community 85 - "Prod Service Dependencies"
Cohesion: 0.33
Nodes (6): condition, depends_on, app, postgres_db, condition, depends_on

### Community 86 - "Prod App Auth Environment"
Cohesion: 0.33
Nodes (6): environment, ADVANCE_PASS_CHECK, BETTER_AUTH_SECRET, BETTER_AUTH_TRUSTED_ORIGINS, BETTER_AUTH_URL, NODE_ENV

### Community 87 - "Dev Service Dependencies"
Cohesion: 0.33
Nodes (6): condition, depends_on, app, postgres_db, condition, depends_on

### Community 88 - "Dev App Auth Environment"
Cohesion: 0.33
Nodes (6): environment, ADVANCE_PASS_CHECK, BETTER_AUTH_SECRET, BETTER_AUTH_TRUSTED_ORIGINS, BETTER_AUTH_URL, NODE_ENV

### Community 89 - "Dev Prisma Studio Environment"
Cohesion: 0.33
Nodes (6): AUTO_INTROSPECT, DATABASE_URL, STUDIO_BROWSER, STUDIO_HOST, STUDIO_PORT, environment

### Community 90 - "Dev Prisma Studio Service"
Cohesion: 0.33
Nodes (6): container_name, image, networks, ports, restart, prisma-studio

### Community 91 - "Prod Prisma Studio Environment"
Cohesion: 0.33
Nodes (6): AUTO_INTROSPECT, DATABASE_URL, STUDIO_BROWSER, STUDIO_HOST, STUDIO_PORT, environment

### Community 92 - "Prod Prisma Studio Service"
Cohesion: 0.33
Nodes (6): container_name, image, networks, ports, restart, prisma-studio

### Community 93 - "ESLint Configuration"
Cohesion: 0.33
Nodes (4): eslint@^10.17.0, @eslint/js@^10.0.1, eslint, @eslint/js

### Community 94 - "Package Allowed Scripts"
Cohesion: 0.33
Nodes (6): allowScripts, esbuild@0.28.2, prisma@7.10.1, @prisma/engines@7.10.1, sharp@0.34.5, unrs-resolver@1.12.2

### Community 95 - "Package Dependency Overrides"
Cohesion: 0.50
Nodes (4): overrides, minimatch, serialize-javascript, zod

## Ambiguous Edges - Review These
- `ARCHITECTURE.md (Next.js Application Architecture & Development Guide)` → `README Directory Structure (tanstacks/, lib/env.server.ts, lib/templates/, app/(error)/, server.js)`  [AMBIGUOUS]
  README.md · relation: conceptually_related_to

## Knowledge Gaps
- **5 isolated node(s):** `{ signIn, signUp, useSession, getSession, resetPassword }`, `Next.js Breaking-Changes & Upgrade Rules (node_modules/next/dist/docs/)`, `Transactional Email Dispatcher (lib/nodemailer.ts)`, `Email & Password Authentication`, `PWA Support & Themes (@ducanh2912/next-pwa, next-themes)`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 549 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Auth Status & Recovery Pages` to `Settings View & Skeletons`, `App Config Admin Backend`, `Admin & User Actions`, `User Detail & Role Badges`, `Dashboard & Settings Cards`, `Storage & Document Management`, `Navigation & Tab Bar`, `App Header & Breadcrumbs`, `Package Dev Dependencies`, `API Handlers & File Route`, `Admin Analytics & KPI Charts`, `System Update & Discord Auth`, `Runtime Config & Turnstile`, `Package Runtime Dependencies`, `Error Route & Icon Generation`, `User Creation Form & Page`, `Admin Stats & User Cards`, `Session Management Views`, `Account Delete & Password Reset`, `Account Deletion & Dropdown UI`, `Initial Admin Setup Flow`, `Root Layout & Meta Tags`, `Two-Factor Auth Setup UI`, `OAuth Account Linking View`, `Danger Zone Account Deletion`, `Auth Entry Pages`, `Multi-Step Signup Form`, `User Settings Queries & Actions`, `Admin Nav Bar & User List`, `Auth Layout & Build Version`, `Better Auth Server & Route`, `Appearance & Theme Settings`, `Profile Details View`, `App Layout & Sidebar Provider`, `Query Provider & Identity Sync`, `Security Proxy & CSP Headers`, `Admin User Tab & Skeleton`, `Admin Access Guard & Layout`, `Next.js & PWA Config`, `Terms of Service Routes`, `Privacy Redirect Page`, `Terms Redirect Page`?**
  _High betweenness centrality (0.133) - this node is a cross-community bridge._
- **What connects `{ signIn, signUp, useSession, getSession, resetPassword }`, `Next.js Breaking-Changes & Upgrade Rules (node_modules/next/dist/docs/)`, `Transactional Email Dispatcher (lib/nodemailer.ts)` to the rest of the system?**
  _5 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Settings View & Skeletons` be split into smaller, more focused modules?**
  _Cohesion score 0.05714285714285714 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Auth Status & Recovery Pages` to `Settings View & Skeletons`, `App Config Admin Backend`, `User Detail & Role Badges`, `Dashboard & Settings Cards`, `Storage & Document Management`, `Navigation & Tab Bar`, `Passkey & Confirm Provider`, `App Header & Breadcrumbs`, `UI Alert & Input Primitives`, `Package Dev Dependencies`, `Storage Actions & Index Exports`, `Admin Analytics & KPI Charts`, `System Update & Discord Auth`, `Runtime Config & Turnstile`, `Package Runtime Dependencies`, `Email & Dashboard Interactions`, `Admin Dashboard Hooks & Actions`, `User Creation Form & Page`, `Admin Stats & User Cards`, `Session Management Views`, `Account Delete & Password Reset`, `App Settings Form & Test Mail`, `Account Deletion & Dropdown UI`, `Root Layout & Meta Tags`, `Dashboard Page & Card UI`, `Two-Factor Auth Setup UI`, `OAuth Account Linking View`, `Danger Zone Account Deletion`, `Multi-Step Signup Form`, `User Config Context Provider`, `Storage Tree View UI`, `Route Loading Skeletons`, `User Management Hook & Types`, `App Tabs & Drag Scroll`, `Appearance & Theme Settings`, `Signup Policy Acceptance UI`, `Query Provider & Identity Sync`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `Architecture & Agent Docs` be split into smaller, more focused modules?**
  _Cohesion score 0.05632360471070148 - nodes in this community are weakly interconnected._
- **Why does `cn()` connect `UI Alert & Input Primitives` to `Settings View & Skeletons`, `User Detail & Role Badges`, `Dashboard & Settings Cards`, `Storage & Document Management`, `Navigation & Tab Bar`, `Passkey & Confirm Provider`, `App Header & Breadcrumbs`, `Auth Status & Recovery Pages`, `Admin Analytics & KPI Charts`, `System Update & Discord Auth`, `Package Runtime Dependencies`, `User Creation Form & Page`, `Admin Stats & User Cards`, `Session Management Views`, `Account Delete & Password Reset`, `Account Deletion & Dropdown UI`, `Dashboard Page & Card UI`, `Two-Factor Auth Setup UI`, `OAuth Account Linking View`, `Session Card & Date Utilities`, `Multi-Step Signup Form`, `Admin Nav Bar & User List`, `Storage Tree View UI`, `App Tabs & Drag Scroll`, `Auth Layout & Build Version`, `Appearance & Theme Settings`, `General Settings Options`, `Signup Policy Acceptance UI`, `App Layout & Sidebar Provider`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `ARCHITECTURE.md (Next.js Application Architecture & Development Guide)` and `README Directory Structure (tanstacks/, lib/env.server.ts, lib/templates/, app/(error)/, server.js)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._