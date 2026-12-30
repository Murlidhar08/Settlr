"use client"

import { AppHeader } from "@/components/header"
import { useConfirm } from "@/components/providers/confirm-provider"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { CountUp } from "@/components/ui/count-up"
import { Input } from "@/components/ui/input"
import { containerVariants, itemVariants } from "@/lib/animations"
import { useSession } from "@/lib/auth/auth-client"
import { tran } from "@/lib/languages/i18n"
import { cn } from "@/lib/utils"
import { useBusinessDetails, useDeleteBusiness, useSwitchBusiness, useUpdateBusiness } from "@/tanstacks/business"
import { motion } from "framer-motion"
import {
    Briefcase,
    Building2,
    Calendar,
    Check,
    ChevronRight,
    Hash,
    HelpCircle,
    Loader2,
    Pencil,
    Trash2,
    Truck,
    UserCheck,
    X
} from "lucide-react"
import { useParams, useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

export default function BusinessDetailPage() {
    const params = useParams()
    const router = useRouter()
    const { data: session, refetch: refetchSession } = useSession()

    const confirm = useConfirm()

    const businessId = params.businessId as string
    const activeId = session?.user?.activeBusinessId || null

    const { data, isLoading } = useBusinessDetails(businessId)

    const updateBusinessMutation = useUpdateBusiness()
    const deleteBusinessMutation = useDeleteBusiness()
    const switchBusinessMutation = useSwitchBusiness()

    const isSubmitting = updateBusinessMutation.isPending || deleteBusinessMutation.isPending || switchBusinessMutation.isPending

    const [isEditing, setIsEditing] = useState(false)
    const [editName, setEditName] = useState("")

    if (isLoading) {
        return (
            <div className="w-full bg-background min-h-screen pb-34">
                <div className="flex flex-col items-center justify-center py-32 space-y-4">
                    <Loader2 className="animate-spin text-primary" size={40} />
                    <p className="text-muted-foreground font-medium">{tran("common.loading")}</p>
                </div>
            </div>
        )
    }

    if (!data) {
        return (
            <div className="w-full bg-background">
                <div className="text-center py-20 space-y-4">
                    <div className="mx-auto w-12 h-12 bg-muted rounded-xl flex items-center justify-center text-muted-foreground border border-border">
                        <Building2 className="h-5 w-5 stroke-[1.5]" />
                    </div>
                    <p className="text-muted-foreground font-medium">Business not found</p>
                    <Button variant="outline" onClick={() => router.push("/business")}>Back to Businesses</Button>
                </div>
            </div>
        )
    }

    const { business, counts, accounts, stats } = data
    const isCurrentlyActive = activeId === business.id

    const handleSwitchActive = async () => {
        if (isCurrentlyActive || isSubmitting) return
        switchBusinessMutation.mutate({ businessId: business.id }, {
            onSuccess: async () => {
                await refetchSession()
                toast.success(tran("business.msg.switched"))
                router.push("/dashboard")
            },
            onError: () => {
                toast.error(tran("business.msg.switch_failed"))
            }
        })
    }

    const handleUpdateName = async () => {
        if (!editName.trim() || isSubmitting) return
        updateBusinessMutation.mutate({ id: business.id, name: editName }, {
            onSuccess: () => {
                setIsEditing(false)
                toast.success(tran("business.msg.updated"))
            },
            onError: (error: any) => {
                toast.error(error.message || tran("business.msg.update_failed"))
            }
        })
    }

    const handleDelete = async () => {
        if (isSubmitting) return

        const res = await confirm({
            title: tran("business.hold_on"),
            description: tran("business.delete_confirm", { name: business.name }),
            confirmText: tran("common.delete"),
            cancelText: tran("common.cancel"),
            destructive: true
        })
        if (!res) return

        deleteBusinessMutation.mutate(business.id, {
            onSuccess: () => {
                toast.success(tran("business.msg.deleted"))
                router.push("/business")
            },
            onError: (error: any) => {
                toast.error(error.message || tran("business.msg.delete_failed"))
            }
        })
    }

    return (
        <div className="w-full bg-background">
            <AppHeader
                showProfile={false}
                title={business.name}
                menuItems={[{
                    icon: <Trash2 />,
                    onClick: handleDelete,
                    destructive: true,
                    label: tran("common.delete")
                }]}
            />

            <motion.div
                variants={containerVariants}
                animate="show"
                className="mx-auto max-w-4xl p-4 sm:p-6 space-y-8"
            >
                {/* Header Information Card */}
                <motion.div variants={itemVariants}>
                    <Card className="p-6 border border-border bg-card rounded-2xl">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div className="space-y-3 flex-1">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-muted/50 border border-border text-foreground flex items-center justify-center">
                                        <Building2 className="h-5 w-5 stroke-[1.5]" />
                                    </div>
                                    <div className="flex-1">
                                        {isEditing ? (
                                            <div className="flex gap-2 max-w-md">
                                                <Input
                                                    value={editName}
                                                    onChange={(e) => setEditName(e.target.value)}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleUpdateName()}
                                                    autoFocus
                                                    className="h-9 font-medium text-base rounded-lg"
                                                />
                                                <Button size="icon" onClick={handleUpdateName} className="h-9 w-9 shrink-0 rounded-lg"><Check size={16} /></Button>
                                                <Button size="icon" variant="ghost" onClick={() => setIsEditing(false)} className="h-9 w-9 shrink-0 rounded-lg"><X size={16} /></Button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <h2 className="text-xl font-semibold tracking-tight">{business.name}</h2>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 rounded-lg hover:bg-muted text-muted-foreground"
                                                    onClick={() => {
                                                        setEditName(business.name)
                                                        setIsEditing(true)
                                                    }}
                                                >
                                                    <Pencil className="h-3.5 w-3.5 stroke-[1.5]" />
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                                    <span className="flex items-center gap-1.5 font-mono"><Hash className="h-3.5 w-3.5 stroke-[1.5]" />{business.id}</span>
                                    <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5 stroke-[1.5]" /> Created {new Date(business.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-3 flex-wrap">
                                {isCurrentlyActive ? (
                                    <span className="flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                                        {tran("business.active")}
                                    </span>
                                ) : (
                                    <Button
                                        onClick={handleSwitchActive}
                                        disabled={isSubmitting}
                                        className="rounded-xl px-4 h-10 font-medium"
                                    >
                                        {isSubmitting ? <Loader2 size={15} className="animate-spin mr-2" /> : null}
                                        Mark as active
                                    </Button>
                                )}
                            </div>
                        </div>
                    </Card>
                </motion.div>

                {/* Financial Summary Stats */}
                <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
                        <span className="text-xs font-medium text-muted-foreground">Liquid cash</span>
                        <p className="text-2xl font-semibold tracking-tight tabular-nums text-foreground leading-none">
                            <CountUp value={stats.liquidCash} />
                        </p>
                        <p className="text-xs text-muted-foreground">Money accounts total</p>
                    </div>

                    <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
                        <div className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                            <p className="text-xs font-medium text-muted-foreground">Receivable</p>
                        </div>
                        <div className="text-2xl font-semibold tracking-tight tabular-nums leading-none text-emerald-600 dark:text-emerald-400">
                            <CountUp value={stats.receivable} />
                        </div>
                        <p className="text-xs text-muted-foreground">To collect from parties</p>
                    </div>

                    <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
                        <div className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-600 dark:bg-rose-400" />
                            <p className="text-xs font-medium text-muted-foreground">Payable</p>
                        </div>
                        <div className="text-2xl font-semibold tracking-tight tabular-nums leading-none text-rose-600 dark:text-rose-400">
                            <CountUp value={stats.payable} />
                        </div>
                        <p className="text-xs text-muted-foreground">To pay to parties</p>
                    </div>

                    <div className="rounded-2xl border border-border bg-card p-5 space-y-2">
                        <span className="text-xs font-medium text-muted-foreground">Net worth</span>
                        <p className="text-2xl font-semibold tracking-tight tabular-nums leading-none text-foreground">
                            <CountUp value={stats.netWorth} />
                        </p>
                        <p className="text-xs text-muted-foreground">Total standing</p>
                    </div>
                </motion.div>

                {/* Directory & Entity Counts */}
                <motion.div variants={itemVariants} className="space-y-3">
                    <h3 className="text-sm font-medium text-muted-foreground px-1">Directory & contacts</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: "Customers", count: counts.customer, icon: <UserCheck className="h-4 w-4 stroke-[1.5]" /> },
                            { label: "Suppliers", count: counts.supplier, icon: <Truck className="h-4 w-4 stroke-[1.5]" /> },
                            { label: "Employees", count: counts.employee, icon: <Briefcase className="h-4 w-4 stroke-[1.5]" /> },
                            { label: "Other", count: counts.other, icon: <HelpCircle className="h-4 w-4 stroke-[1.5]" /> },
                        ].map((item, i) => (
                            <Card key={i} className="p-5 flex flex-row items-center justify-between border border-border bg-card rounded-2xl">
                                <div className="space-y-1">
                                    <p className="text-xs text-muted-foreground">{item.label}</p>
                                    <h4 className="text-2xl font-semibold tracking-tight tabular-nums">{item.count}</h4>
                                </div>
                                <div className="h-9 w-9 rounded-lg border border-border/60 bg-muted/40 text-muted-foreground flex items-center justify-center shrink-0">
                                    {item.icon}
                                </div>
                            </Card>
                        ))}
                    </div>
                </motion.div>

                {/* Additional Stats Section */}
                <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="p-5 flex flex-row items-center justify-between border border-border bg-card rounded-2xl">
                        <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">Total transactions</p>
                            <h4 className="text-2xl font-semibold tracking-tight tabular-nums">{counts.transaction}</h4>
                        </div>
                        <div className="h-9 w-9 rounded-lg border border-border/60 bg-muted/40 text-muted-foreground flex items-center justify-center shrink-0">
                            <ChevronRight className="h-4 w-4 stroke-[1.5]" />
                        </div>
                    </Card>

                    <Card className="p-5 flex flex-row items-center justify-between border border-border bg-card rounded-2xl">
                        <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">Total accounts</p>
                            <h4 className="text-2xl font-semibold tracking-tight tabular-nums">{counts.accounts}</h4>
                        </div>
                        <div className="h-9 w-9 rounded-lg border border-border/60 bg-muted/40 text-muted-foreground flex items-center justify-center shrink-0">
                            <ChevronRight className="h-4 w-4 stroke-[1.5]" />
                        </div>
                    </Card>
                </motion.div>
            </motion.div>
        </div>
    )
}
