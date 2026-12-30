"use client"

import { useConfirm } from "@/components/providers/confirm-provider"
import { useUserConfig } from "@/components/providers/user-config-provider"
import { AddTransactionModal } from "@/components/transaction/add-transaction-modal"
import { FormattedDate, FormattedTime } from "@/components/ui/date-time"
import { useDeleteTransaction } from "@/tanstacks/cashbook"
import { TransactionDirection } from "@/types/transaction/TransactionDirection"
import { formatAmount, formatDate, formatTime } from "@/utility/transaction"
import { motion } from "framer-motion"
import { ArrowDownLeft, ArrowLeftRight, ArrowRight, ArrowUpRight, CalendarDays, Check, Clock, Eye, FileImage, Hash, History, Pencil, PenSquareIcon, Phone, Receipt, Trash2, User } from "lucide-react"
import { toast } from "sonner"

import { AppHeader } from "@/components/header"
import { DocumentPreview } from "@/components/document-preview"
import { MoveTransactionModal } from "./move-transaction-modal"
import { tran } from "@/lib/languages/i18n"
import { cn } from "@/lib/utils"
import { getFileUrl, formatFileSize } from "@/lib/utils/file"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { FooterButtons } from "@/components/footer-buttons"
import { Button } from "@/components/ui/button"

interface TransactionDetailViewProps {
    transaction: any
    isIn: boolean
}

export function TransactionDetailView({ transaction, isIn }: TransactionDetailViewProps) {
    const { dateFormat, timeFormat } = useUserConfig()
    const confirm = useConfirm()
    const router = useRouter()
    const [isEditOpen, setIsEditOpen] = useState(false)
    const [isMoveOpen, setIsMoveOpen] = useState(false)
    const [previewDoc, setPreviewDoc] = useState<{ url: string; fileName: string } | null>(null)
    const [previewOpen, setPreviewOpen] = useState(false)

    const deleteTransactionMutation = useDeleteTransaction()

    const onDelete = async () => {
        const confirmed = await confirm({
            title: tran("transactions.delete_title"),
            description: tran("transactions.delete_desc"),
            confirmText: tran("transactions.yes_delete"),
            cancelText: tran("common.cancel"),
            destructive: true
        })

        if (confirmed) {
            deleteTransactionMutation.mutate(
                { id: transaction.id },
                {
                    onSuccess: () => {
                        toast.success(tran("transactions.msg.deleted"))
                        router.back()
                    },
                    onError: () => {
                        toast.error(tran("transactions.msg.delete_failed"))
                    }
                }
            )
        }
    }

    return (
        <div className="min-h-full bg-background relative selection:bg-primary/10">
            <AppHeader
                title={tran("transactions.details")}
                showProfile={false}
                menuItems={[
                    {
                        icon: <ArrowLeftRight size={18} />,
                        label: "Move Transaction",
                        onClick: () => setIsMoveOpen(true),
                        destructive: false
                    },
                    {
                        icon: <Trash2 size={18} />,
                        label: tran("transactions.delete_permanent"),
                        onClick: async () => await onDelete(),
                        destructive: true
                    }
                ]}
            />

            <main className="relative z-10 mx-auto max-w-6xl px-4 pb-32 pt-4 md:px-8">
                <div className="flex flex-col lg:grid lg:grid-cols-12 gap-8 lg:gap-12">

                    {/* LEFT COLUMN: BADGE & AMOUNT (Sticky) */}
                    <div className="lg:col-span-5 space-y-8 lg:sticky lg:top-28 h-fit">
                        {/* STATUS HERO */}
                        <section className="flex flex-col items-center lg:items-start text-center lg:text-left gap-3.5">
                            <div
                                className={cn(
                                    "flex h-12 w-12 items-center justify-center rounded-xl",
                                    isIn ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                                )}
                            >
                                <Check className="h-5 w-5 stroke-2" />
                            </div>

                            <div className="space-y-1.5">
                                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
                                    {tran("transactions.audit")}
                                </h1>
                                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted/50 border border-border/60">
                                        <CalendarDays className="h-3.5 w-3.5 text-muted-foreground stroke-[1.5]" />
                                        <span className="text-xs font-medium text-muted-foreground" suppressHydrationWarning>
                                            <FormattedDate date={transaction.date} />
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted/50 border border-border/60">
                                        <Clock className="h-3.5 w-3.5 text-muted-foreground stroke-[1.5]" />
                                        <span className="text-xs font-medium text-muted-foreground" suppressHydrationWarning>
                                            <FormattedTime date={transaction.date} />
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* AMOUNT CARD */}
                        <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 text-center lg:text-left">
                            <div className={cn("absolute top-0 left-0 w-1 h-full", isIn ? "bg-emerald-600 dark:bg-emerald-400" : "bg-rose-600 dark:bg-rose-400")} />

                            <p className="text-xs font-medium text-muted-foreground mb-3">
                                {tran("transactions.net_impact")}
                            </p>

                            <div className="space-y-4">
                                <p className={cn(
                                    "text-3xl sm:text-4xl font-semibold tracking-tight tabular-nums",
                                    isIn ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                                )}>
                                    {formatAmount(transaction.amount, true, isIn ? 'IN' : 'OUT')}
                                </p>

                                <div className="flex justify-center lg:justify-start">
                                    <div className={cn(
                                        "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium",
                                        isIn
                                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                            : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                                    )}>
                                        {isIn ? <ArrowDownLeft className="h-3.5 w-3.5 stroke-[1.5]" /> : <ArrowUpRight className="h-3.5 w-3.5 stroke-[1.5]" />}
                                        {isIn ? tran("transactions.inward") : tran("transactions.outward")}
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* RIGHT COLUMN: DATA GRID */}
                    <div className="lg:col-span-7 space-y-8">
                        {/* Transaction Flow */}
                        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                            <p className="mb-4 text-xs font-medium text-muted-foreground">{tran("transactions.flow_pathway")}</p>

                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-muted/20 p-4 rounded-xl border border-border/60">
                                {/* From Account */}
                                <AccountNode
                                    account={transaction.fromAccount}
                                    label={tran("transactions.origin")}
                                    isSource={true}
                                    side={isIn ? "left" : "right"}
                                />

                                {/* Arrow */}
                                <div className="shrink-0 h-8 w-8 rounded-lg bg-background border border-border flex items-center justify-center text-muted-foreground">
                                    <ArrowRight className="h-4 w-4 stroke-[1.5]" />
                                </div>

                                {/* To Account */}
                                <AccountNode
                                    account={transaction.toAccount}
                                    label={tran("transactions.destination")}
                                    isSource={false}
                                    side={isIn ? "right" : "left"}
                                />
                            </div>
                        </section>

                        {/* Audit Details */}
                        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                            <p className="mb-4 text-xs font-medium text-muted-foreground">{tran("transactions.audit_trail")}</p>

                            <div className="grid grid-cols-1 gap-1">
                                <DetailRow icon={<Hash className="h-5 w-5 text-indigo-500" />} label={tran("transactions.ref_number")}>
                                    <span className="font-mono font-black text-foreground/80 text-[13px] break-all select-all">
                                        {transaction.id}
                                    </span>
                                </DetailRow>

                                <Divider />

                                {transaction.party && (
                                    <>
                                        <DetailRow icon={<User className="h-5 w-5 text-blue-500" />} label={tran("transactions.entity_relation")}>
                                            <div className="text-right">
                                                <p className="font-black text-xl tracking-tight text-primary">{transaction.party.name}</p>
                                                {transaction.party.contactNo && (
                                                    <div className="flex items-center justify-end gap-2 mt-1 px-3 py-1 rounded-full bg-primary/5 border border-primary/10">
                                                        <Phone size={10} className="text-primary/60" />
                                                        <span className="text-[10px] font-black text-primary/80">{transaction.party.contactNo}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </DetailRow>
                                        <Divider />
                                    </>
                                )}

                                <DetailRow icon={<PenSquareIcon className="h-5 w-5 text-emerald-500" />} label={tran("transactions.log_originator")}>
                                    <div className="flex items-center justify-start md:justify-end gap-3 text-right">
                                        <span className="font-black text-lg text-foreground/80">{transaction.user.name}</span>
                                    </div>
                                </DetailRow>

                                <Divider />

                                <DetailRow icon={<CalendarDays className="h-5 w-5 text-amber-500" />} label={tran("transactions.recorded_at")}>
                                    <div className="text-start md:text-right flex flex-col items-start md:items-end">
                                        <span className="font-black text-[14px] text-foreground/80">
                                            {formatDate(transaction.createdAt, dateFormat)}
                                        </span>
                                        <span className="text-[11px] font-bold text-muted-foreground/40 uppercase tracking-widest">{formatTime(transaction.createdAt, timeFormat)}</span>
                                    </div>
                                </DetailRow>

                                {transaction.updatedAt > transaction.createdAt && (
                                    <>
                                        <Divider />
                                        <DetailRow icon={<History className="h-4 w-4 text-rose-500 stroke-[1.5]" />} label={tran("transactions.modified_history")}>
                                            <div className="text-start md:text-right flex flex-col items-start md:items-end text-muted-foreground">
                                                <span className="font-medium text-sm tabular-nums">
                                                    {formatDate(transaction.updatedAt, dateFormat)}
                                                </span>
                                                <span className="text-xs tabular-nums">
                                                    {formatTime(transaction.updatedAt, timeFormat)}
                                                </span>
                                            </div>
                                        </DetailRow>
                                    </>
                                )}
                            </div>
                        </section>

                        {/* Description Box */}
                        {transaction.description && (
                            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                                <p className="mb-2 text-xs font-medium text-muted-foreground">{tran("transactions.narrative")}</p>
                                <p className="text-sm sm:text-base text-foreground leading-relaxed">
                                    {transaction.description}
                                </p>
                            </section>
                        )}

                        {/* Attached Documents & Invoices */}
                        {transaction.documents && transaction.documents.length > 0 && (
                            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                                <div className="mb-4 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Receipt className="h-4 w-4 text-muted-foreground stroke-[1.5]" />
                                        <p className="text-xs font-medium text-muted-foreground">Invoices & documents</p>
                                    </div>
                                    <span className="text-xs font-mono tabular-nums text-muted-foreground">
                                        {transaction.documents.length} {transaction.documents.length === 1 ? "file" : "files"}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    {transaction.documents.map((doc: any) => {
                                        const isPdf = doc.fileName?.toLowerCase().endsWith(".pdf") || doc.fileType === "application/pdf";
                                        return (
                                            <div
                                                key={doc.id}
                                                onClick={() => {
                                                    setPreviewDoc({
                                                        url: getFileUrl(doc.documentRelativePath),
                                                        fileName: doc.fileName,
                                                    });
                                                    setPreviewOpen(true);
                                                }}
                                                className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/20 hover:bg-muted/40 cursor-pointer transition-colors group/item"
                                            >
                                                <div className={cn(
                                                    "h-9 w-9 shrink-0 rounded-lg flex items-center justify-center font-medium text-xs",
                                                    isPdf ? "bg-rose-500/10 text-rose-600 dark:text-rose-400" : "bg-primary/10 text-primary"
                                                )}>
                                                    {isPdf ? "PDF" : <FileImage className="h-4 w-4 stroke-[1.5]" />}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-foreground truncate group-hover/item:text-primary transition-colors">
                                                        {doc.fileName}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {doc.fileSize ? formatFileSize(doc.fileSize) : isPdf ? "PDF document" : "Image file"}
                                                    </p>
                                                </div>
                                                <div className="p-1.5 rounded-lg text-muted-foreground group-hover/item:text-foreground transition-colors">
                                                    <Eye className="h-4 w-4 stroke-[1.5]" />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>
                        )}
                    </div>
                </div>
            </main>

            <FooterButtons>
                <Button onClick={() => setIsEditOpen(true)} className="h-11 w-11 md:w-auto md:px-5 rounded-xl md:gap-2 font-medium bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 p-0 md:py-2">
                    <Pencil className="h-4 w-4 stroke-[1.5]" />
                    <span className="hidden md:inline text-sm">
                        {tran("transactions.edit_entry")}
                    </span>
                </Button>
            </FooterButtons>

            <AddTransactionModal
                title={tran("transactions.edit_entry_audit")}
                transactionData={transaction}
                direction={isIn ? TransactionDirection.IN : TransactionDirection.OUT}
                partyId={transaction.partyId}
                open={isEditOpen}
                onOpenChange={setIsEditOpen}
            >
                <></>
            </AddTransactionModal>

            <MoveTransactionModal
                transaction={transaction}
                open={isMoveOpen}
                onOpenChange={setIsMoveOpen}
            />

            {/* Document Preview Lightbox */}
            {previewDoc && (
                <DocumentPreview
                    isOpen={previewOpen}
                    onClose={() => {
                        setPreviewOpen(false);
                        setPreviewDoc(null);
                    }}
                    url={previewDoc.url}
                    fileName={previewDoc.fileName}
                />
            )}
        </div>
    )
}

function Divider() {
    return <div className="h-px w-full bg-linear-to-r from-transparent via-border/40 to-transparent my-3" />
}

function AccountNode({ account, label, isSource, side }: { account: any, label: string, isSource: boolean, side: 'left' | 'right' }) {
    const targetHref = account?.party?.id
        ? `/parties/${account.party.id}`
        : account?.partyId
            ? `/parties/${account.partyId}`
            : account?.id
                ? `/accounts/${account.id}`
                : null

    const nodeContent = (
        <div className={cn(
            "relative p-3 rounded-xl w-full flex items-center justify-center border transition-colors group",
            isSource
                ? "bg-background border-border hover:bg-muted/40"
                : "bg-primary/5 border-primary/20 hover:bg-primary/10"
        )}>
            <div className="flex flex-col items-center gap-1 overflow-hidden">
                <span className="font-medium text-sm text-foreground group-hover:text-primary transition-colors truncate w-full px-1">
                    {account?.party?.name || account?.name}
                </span>
                <span className="text-xs text-muted-foreground capitalize truncate max-w-28">
                    {(account.categoryType || account.moneyType || account.type).toLowerCase()}
                </span>
            </div>
        </div>
    )

    return (
        <div className="flex flex-col items-center text-center space-y-1.5 flex-1 px-1 max-w-48">
            <span className="text-xs font-medium text-muted-foreground">{label}</span>
            {targetHref ? (
                <Link href={targetHref as any} className="w-full">
                    {nodeContent}
                </Link>
            ) : (
                nodeContent
            )}
        </div>
    )
}

function DetailRow({
    label,
    icon,
    children,
}: {
    label: string
    icon: React.ReactNode
    children: React.ReactNode
}) {
    return (
        <div className="flex flex-col sm:flex-row items-start md:items-center justify-between gap-2 px-1 py-1 group/row hover:bg-muted/5 rounded-3xl transition-colors">
            <div className="flex items-start md:items-center gap-5">
                <div className="p-2 rounded-2xl bg-muted/50 border border-border/10 shadow-inner transition-transform duration-300">
                    {icon}
                </div>
                <span className="text-[12px] font-black uppercase tracking-[0.3em] text-muted-foreground/50 transition-colors leading-none">{label}</span>
            </div>
            <div className="w-full sm:w-auto text-start md:text-center overflow-hidden">
                {children}
            </div>
        </div>
    )
}
