"use client";

import { AtSign, Mail, Phone, User } from "lucide-react";
import { tran } from "@/lib/languages/i18n";

interface ProfileDetailsListProps {
  user?: {
    name?: string | null;
    username?: string | null;
    email?: string | null;
    contactNo?: string | null;
    contactVerified?: boolean | null;
  } | null;
}

export function ProfileDetailsList({ user }: ProfileDetailsListProps) {
  return (
    <section className="space-y-2">
      <h2 className="text-xs font-medium text-muted-foreground px-1">
        Account details
      </h2>
      <dl className="rounded-xl bg-card border border-border/70 divide-y divide-border/70 overflow-hidden">
        <DetailRow
          icon={User}
          label={tran("profile.full_name")}
          value={user?.name || tran("profile.not_set")}
        />
        <DetailRow
          icon={AtSign}
          label="Username"
          value={user?.username ? `@${user.username}` : tran("profile.not_set")}
          mono={Boolean(user?.username)}
        />
        <DetailRow
          icon={Mail}
          label={tran("profile.email_address")}
          value={user?.email || tran("profile.not_set")}
          mono={Boolean(user?.email)}
        />
        <DetailRow
          icon={Phone}
          label={tran("profile.phone_number")}
          value={user?.contactNo || tran("profile.not_set")}
          mono={Boolean(user?.contactNo)}
          status={
            user?.contactNo ? (
              user.contactVerified ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 shrink-0">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                  />
                  Verified
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 shrink-0">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-amber-600 dark:bg-amber-400"
                  />
                  Unverified
                </span>
              )
            ) : null
          }
        />
      </dl>
    </section>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
  mono,
  status,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  mono?: boolean;
  status?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-4">
      <dt className="flex items-center gap-3 text-xs text-muted-foreground sm:w-48 shrink-0">
        <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
        <span>{label}</span>
      </dt>
      <div className="flex items-center justify-between sm:justify-end gap-3 flex-1 min-w-0">
        <dd
          className={
            mono
              ? "font-mono text-sm text-foreground truncate"
              : "text-sm font-medium text-foreground truncate"
          }
        >
          {value}
        </dd>
        {status}
      </div>
    </div>
  );
}
