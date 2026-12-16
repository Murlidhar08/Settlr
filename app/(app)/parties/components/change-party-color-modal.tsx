"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { useUpdateParty } from "@/tanstacks/parties"
import { getInitials } from "@/utility/common-function"
import { Check, CheckCircle2, Loader2, Palette, RotateCcw, Type } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "sonner"

const PRESET_COLORS = [
  "#6366f1", // Indigo
  "#3b82f6", // Blue
  "#0ea5e9", // Sky
  "#06b6d4", // Cyan
  "#14b8a6", // Teal
  "#10b981", // Emerald
  "#22c55e", // Green
  "#84cc16", // Lime
  "#eab308", // Yellow
  "#f59e0b", // Amber
  "#f97316", // Orange
  "#ef4444", // Red
  "#f43f5e", // Rose
  "#ec4899", // Pink
  "#a855f7", // Purple
  "#64748b", // Slate
]

const PRESET_TEXT_COLORS = [
  "#ffffff", // White
  "#0f172a", // Slate 900
  "#334155", // Slate 700
  "#6366f1", // Indigo
  "#3b82f6", // Blue
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#ef4444", // Red
  "#ec4899", // Pink
  "#a855f7", // Purple
]

interface ChangePartyColorModalProps {
  party: {
    id: string
    name: string
    color?: string | null
    textColor?: string | null
  }
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ChangePartyColorModal({
  party,
  open,
  onOpenChange,
}: ChangePartyColorModalProps) {
  const router = useRouter()
  const updatePartyMutation = useUpdateParty()
  const [selectedColor, setSelectedColor] = useState<string | null>(party?.color ?? null)
  const [selectedTextColor, setSelectedTextColor] = useState<string | null>(party?.textColor ?? null)

  useEffect(() => {
    if (open) {
      setSelectedColor(party?.color ?? null)
      setSelectedTextColor(party?.textColor ?? null)
    }
  }, [open, party?.color, party?.textColor])

  const handleSave = () => {
    updatePartyMutation.mutate(
      {
        partyId: party.id,
        data: {
          color: selectedColor,
          textColor: selectedTextColor,
        },
      },
      {
        onSuccess: (success) => {
          if (success) {
            toast.success("Party colors updated", {
              icon: <CheckCircle2 className="h-4 w-4 text-emerald-500" />,
            })
            onOpenChange(false)
            router.refresh()
          } else {
            toast.error("Failed to update party colors")
          }
        },
        onError: () => {
          toast.error("Failed to update party colors")
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-md max-h-[90dvh] overflow-y-auto rounded-3xl p-4 sm:p-6">
        <DialogHeader>
          <div className="flex items-center gap-3 pr-6">
            <div
              className="h-10 w-10 shrink-0 rounded-2xl flex items-center justify-center shadow-sm transition-colors"
              style={{
                backgroundColor: selectedColor || "#6366f1",
                color: selectedTextColor || "#ffffff",
              }}
            >
              <Palette size={20} />
            </div>
            <div className="text-left min-w-0">
              <DialogTitle className="text-lg sm:text-xl font-black tracking-tight">
                Change Party Colors
              </DialogTitle>
              <DialogDescription className="text-xs font-medium truncate">
                Customize colors for <span className="font-bold text-foreground">{party?.name}</span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Live Preview */}
          <div
            className="flex items-center gap-3.5 rounded-2xl border-2 p-3 transition-colors bg-muted/20"
            style={selectedColor ? { borderColor: `${selectedColor}40` } : undefined}
          >
            <div className="relative shrink-0">
              <Avatar className="h-12 w-12 ring-2 ring-background shadow-sm">
                <AvatarFallback
                  className="font-black text-base transition-colors"
                  style={{
                    backgroundColor: selectedColor || "#64748b",
                    color: selectedTextColor || "#ffffff",
                  }}
                >
                  {getInitials(party?.name || "P")}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-background p-0.5 shadow-sm">
                <div
                  className="h-full w-full rounded-full bg-primary"
                  style={selectedColor ? { backgroundColor: selectedColor } : undefined}
                />
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p
                className="truncate font-black text-base tracking-tight transition-colors"
                style={selectedTextColor ? { color: selectedTextColor } : undefined}
              >
                {party?.name}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/70 truncate">
                Bg: {selectedColor ? selectedColor.toUpperCase() : "Default"} • Text: {selectedTextColor ? selectedTextColor.toUpperCase() : "Default"}
              </p>
            </div>
            {(selectedColor || selectedTextColor) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedColor(null)
                  setSelectedTextColor(null)
                }}
                className="h-8 px-2.5 rounded-xl text-xs font-bold text-muted-foreground hover:text-foreground gap-1 shrink-0"
              >
                <RotateCcw size={13} />
                Reset
              </Button>
            )}
          </div>

          {/* Background / Accent Color Section */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground/70 flex items-center gap-1.5">
                <Palette size={12} />
                Background Color
              </p>
              <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-bold text-muted-foreground hover:text-foreground">
                <span>Custom</span>
                <input
                  type="color"
                  value={selectedColor || "#6366f1"}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="h-6 w-8 cursor-pointer rounded-lg border border-border bg-transparent p-0"
                />
              </label>
            </div>
            <div className="grid grid-cols-8 gap-2">
              {PRESET_COLORS.map((color) => {
                const isSelected = selectedColor?.toLowerCase() === color.toLowerCase()
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    aria-label={`Select background color ${color}`}
                    className={cn(
                      "h-8 w-full rounded-xl flex items-center justify-center transition-all cursor-pointer active:scale-90",
                      isSelected
                        ? "ring-2 ring-offset-2 ring-offset-background ring-foreground scale-105 shadow-md"
                        : "hover:scale-105 opacity-90 hover:opacity-100"
                    )}
                    style={{ backgroundColor: color }}
                  >
                    {isSelected && <Check size={14} className="text-white stroke-[3]" />}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Text Color Section */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground/70 flex items-center gap-1.5">
                <Type size={12} />
                Text Color
              </p>
              <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-bold text-muted-foreground hover:text-foreground">
                <span>Custom</span>
                <input
                  type="color"
                  value={selectedTextColor || "#ffffff"}
                  onChange={(e) => setSelectedTextColor(e.target.value)}
                  className="h-6 w-8 cursor-pointer rounded-lg border border-border bg-transparent p-0"
                />
              </label>
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {PRESET_TEXT_COLORS.map((color) => {
                const isSelected = selectedTextColor?.toLowerCase() === color.toLowerCase()
                const isLight = color.toLowerCase() === "#ffffff"
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedTextColor(color)}
                    aria-label={`Select text color ${color}`}
                    className={cn(
                      "h-8 w-full rounded-xl flex items-center justify-center transition-all cursor-pointer active:scale-90 border",
                      isLight ? "border-border" : "border-transparent",
                      isSelected
                        ? "ring-2 ring-offset-2 ring-offset-background ring-foreground scale-105 shadow-md"
                        : "hover:scale-105 opacity-90 hover:opacity-100"
                    )}
                    style={{ backgroundColor: color }}
                  >
                    {isSelected && (
                      <Check
                        size={14}
                        className={cn("stroke-[3]", isLight ? "text-slate-900" : "text-white")}
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={updatePartyMutation.isPending}
            className="h-11 rounded-2xl font-bold flex-1"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={updatePartyMutation.isPending}
            className="h-11 rounded-2xl font-bold flex-1 gap-2"
          >
            {updatePartyMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Colors"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
