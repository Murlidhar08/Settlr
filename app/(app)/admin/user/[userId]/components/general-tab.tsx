import { getLabelFromValue, userStatusList } from "@/lib/constants/common";
import { sendWhatsappMessage } from "@/utility/common-function";
import {
  formatDateDifferenceToNow,
  formatUserDateTime,
} from "@/utility/date-time-fn";
import {
  AtSign,
  Briefcase,
  Calendar,
  CheckCircle2,
  Fingerprint,
  Hash,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  UserCheck,
  User as UserIcon,
} from "lucide-react";
import { InfoItem } from "./info-item";

interface GeneralTabProps {
  user: any;
}

export default function GeneralTab({ user }: GeneralTabProps) {
  const provider = user.accounts?.[0]?.providerId || "Credentials";

  return (
    <div className="space-y-6">
      {/* Profile & Account combined clean ledger */}
      <section className="rounded-xl border border-border/70 bg-card divide-y divide-border/70 overflow-hidden">
        <div className="px-6 py-4 bg-muted/30">
          <h2 className="text-sm font-medium text-foreground">Profile</h2>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 divide-border/70">
          <div className="divide-y divide-border/70">
            <InfoItem icon={Hash} label="User ID" value={user.id} mono />
            <InfoItem icon={UserIcon} label="Name" value={user.name} />
            <InfoItem
              icon={Mail}
              label="Email"
              value={
                user.email ? (
                  <a
                    href={`mailto:${user.email}`}
                    className="text-primary hover:underline"
                  >
                    {user.email}
                  </a>
                ) : (
                  "Not provided"
                )
              }
            />
            <InfoItem
              icon={Phone}
              label="Phone"
              mono
              value={
                user.contactNo ? (
                  <a
                    href={`tel:${user.contactNo}`}
                    className="text-primary hover:underline"
                  >
                    {user.contactNo}
                  </a>
                ) : (
                  "Not provided"
                )
              }
            />
          </div>

          <div className="divide-y divide-border/70 md:border-l md:border-border/70">
            <InfoItem
              icon={AtSign}
              label="Username"
              value={user.username ? `@${user.username}` : "Not set"}
              mono
            />
            <InfoItem icon={Fingerprint} label="Provider" value={provider} />
            <InfoItem
              icon={CheckCircle2}
              label="Email verified"
              value={user.emailVerified ? "Yes" : "No"}
            />
            <InfoItem
              icon={UserCheck}
              label="Status"
              value={getLabelFromValue(user.status, userStatusList)}
              highlight
            />
          </div>
        </dl>

        {user.description && (
          <div className="px-6 py-4 space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">Notes</p>
            <p className="text-sm text-foreground leading-relaxed">
              {user.description}
            </p>
          </div>
        )}
      </section>

      {(user.occupation || user.address || user.contactNo) && (
        <section className="rounded-xl border border-border/70 bg-card divide-y divide-border/70 overflow-hidden">
          <div className="px-6 py-4 bg-muted/30">
            <h2 className="text-sm font-medium text-foreground">Details</h2>
          </div>
          <dl className="divide-y divide-border/70">
            {user.occupation && (
              <InfoItem
                icon={Briefcase}
                label="Occupation"
                value={user.occupation}
              />
            )}
            {user.address && (
              <InfoItem icon={MapPin} label="Address" value={user.address} />
            )}
            {user.contactNo && (
              <InfoItem
                icon={MessageCircle}
                label="WhatsApp"
                value={
                  <a
                    href={sendWhatsappMessage(
                      user.contactNo,
                      `Hello, ${user.name}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
                  >
                    Open chat
                  </a>
                }
              />
            )}
          </dl>
        </section>
      )}

      <section className="rounded-xl border border-border/70 bg-card divide-y divide-border/70 overflow-hidden">
        <div className="px-6 py-4 bg-muted/30">
          <h2 className="text-sm font-medium text-foreground">Timestamps</h2>
        </div>
        <dl className="divide-y divide-border/70">
          <InfoItem
            icon={Calendar}
            label="Created"
            mono
            value={`${formatDateDifferenceToNow(user.createdAt)} · ${formatUserDateTime(user.createdAt)}`}
          />
          <InfoItem
            icon={Calendar}
            label="Updated"
            mono
            value={formatUserDateTime(user.updatedAt)}
          />
        </dl>
      </section>
    </div>
  );
}
