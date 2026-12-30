"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth/auth-client";
import { tran } from "@/lib/languages/i18n";
import { toast } from "@/lib/utils/toast";
import { format } from "date-fns";
import { Calendar, Fingerprint, Key, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

export function PasskeyTab() {
  const { data: passkeys, isPending, refetch } = authClient.useListPasskeys();
  const [isAdding, setIsAdding] = useState(false);
  const [passkeyName, setPasskeyName] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const [editingPasskey, setEditingPasskey] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleAddPasskey = async () => {
    if (!passkeyName.trim()) {
      toast.error(tran("security.passkeys.msg.name_required"));
      return;
    }

    setIsAdding(true);
    try {
      const { error } = await authClient.passkey.addPasskey({
        name: passkeyName,
      });
      if (error) {
        toast.error(error.message || tran("security.passkeys.msg.failed_to_register"));
      } else {
        toast.success(tran("security.passkeys.msg.passkey_registered"));
        setIsAddDialogOpen(false);
        setPasskeyName("");
        refetch();
      }
    } catch {
      toast.error(tran("security.passkeys.msg.failed_to_register"));
    } finally {
      setIsAdding(false);
    }
  };

  const handleUpdatePasskey = async () => {
    if (!editingPasskey || !editingPasskey.name.trim()) {
      toast.error(tran("security.passkeys.msg.name_required"));
      return;
    }

    setIsUpdating(true);
    try {
      const { error } = await authClient.passkey.updatePasskey({
        id: editingPasskey.id,
        name: editingPasskey.name,
      });
      if (error) {
        toast.error(error.message || tran("security.passkeys.msg.failed_to_update"));
      } else {
        toast.success(tran("security.passkeys.msg.passkey_updated"));
        setEditingPasskey(null);
        refetch();
      }
    } catch {
      toast.error(tran("security.passkeys.msg.failed_to_update"));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeletePasskey = async (id: string) => {
    try {
      const { error } = await authClient.passkey.deletePasskey({ id });
      if (error) {
        toast.error(error.message || tran("security.passkeys.msg.failed_to_delete"));
      } else {
        toast.success(tran("security.passkeys.msg.passkey_deleted"));
        refetch();
      }
    } catch {
      toast.error(tran("security.passkeys.msg.failed_to_delete"));
    }
  };

  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-border/70 bg-card overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/70 bg-muted/30 px-5 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm font-medium text-foreground">
              Registered passkeys
            </span>
            <span className="font-mono text-xs tabular-nums text-muted-foreground">
              {passkeys?.length ?? 0}
            </span>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => setIsAddDialogOpen(true)}
            className="h-9 rounded-lg px-3 text-xs font-medium gap-2 shrink-0 transition-colors duration-150 cursor-pointer"
          >
            <Plus className="size-4" strokeWidth={1.5} />
            <span>{tran("security.passkeys.add_passkey")}</span>
          </Button>
        </div>

        {isPending ? (
          <div className="divide-y divide-border/70">
            {[1, 2].map((i) => (
              <div key={i} className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-9 rounded-lg shrink-0" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-36 rounded-md" />
                    <Skeleton className="h-3 w-24 rounded-md" />
                  </div>
                </div>
                <Skeleton className="h-9 w-20 rounded-lg shrink-0" />
              </div>
            ))}
          </div>
        ) : passkeys && passkeys.length > 0 ? (
          <div className="divide-y divide-border/70">
            {passkeys.map((passkey) => (
              <div
                key={passkey.id}
                className="flex items-center justify-between gap-4 px-5 py-4 hover:bg-muted/30 transition-colors duration-150"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-9 rounded-lg border border-border/70 bg-muted/40 text-muted-foreground flex items-center justify-center shrink-0">
                    <Fingerprint
                      className="size-4"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-medium text-foreground truncate">
                      {passkey.name || tran("security.passkeys.unnamed_passkey")}
                    </p>
                    <p className="flex items-center gap-1.5 font-mono text-xs tabular-nums text-muted-foreground">
                      <Calendar className="size-3.5" strokeWidth={1.5} aria-hidden="true" />
                      <span>{format(new Date(passkey.createdAt), "PPP")}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={tran("security.passkeys.edit_passkey_title")}
                    onClick={() =>
                      setEditingPasskey({
                        id: passkey.id,
                        name: passkey.name || "",
                      })
                    }
                    className="size-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors duration-150 cursor-pointer"
                  >
                    <Pencil className="size-4" strokeWidth={1.5} />
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger
                      render={
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={tran("security.passkeys.delete_passkey")}
                          className="size-9 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors duration-150 cursor-pointer"
                        >
                          <Trash2 className="size-4" strokeWidth={1.5} />
                        </Button>
                      }
                    />
                    <AlertDialogContent className="rounded-xl p-6 border border-border/70 shadow-sm">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-base font-medium">
                          {tran("security.passkeys.delete_passkey_title")}
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-sm text-muted-foreground">
                          {tran("security.passkeys.delete_passkey_desc")}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter className="mt-4">
                        <AlertDialogCancel className="h-9 rounded-lg text-sm font-medium">
                          {tran("common.cancel")}
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDeletePasskey(passkey.id)}
                          className="h-9 rounded-lg text-sm font-medium bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          {tran("security.passkeys.delete_passkey")}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center space-y-3">
            <div className="size-9 rounded-lg border border-border/70 bg-muted/40 flex items-center justify-center mx-auto text-muted-foreground">
              <Key className="size-4" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                {tran("security.passkeys.no_passkeys")}
              </p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                {tran("security.passkeys.description")}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsAddDialogOpen(true)}
              className="h-9 rounded-lg px-4 text-sm font-medium transition-colors duration-150 cursor-pointer"
            >
              {tran("security.passkeys.register_passkey")}
            </Button>
          </div>
        )}
      </div>

      {/* Add Passkey Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="rounded-xl p-6 sm:max-w-md border border-border/70 shadow-sm">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-base font-medium">
              {tran("security.passkeys.register_passkey")}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {tran("security.passkeys.description")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-2">
            <Label
              htmlFor="passkey-name"
              className="text-xs font-medium text-muted-foreground"
            >
              {tran("security.passkeys.passkey_name")}
            </Label>
            <Input
              id="passkey-name"
              value={passkeyName}
              onChange={(e) => setPasskeyName(e.target.value)}
              placeholder={tran("security.passkeys.passkey_name")}
              className="h-10 rounded-lg border-border/70 text-sm"
              autoFocus
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsAddDialogOpen(false)}
              className="h-9 rounded-lg px-4 text-sm font-medium"
            >
              {tran("common.cancel")}
            </Button>
            <Button
              type="button"
              onClick={handleAddPasskey}
              disabled={isAdding || !passkeyName.trim()}
              className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
            >
              <LoadingSwap isLoading={isAdding}>
                {tran("security.passkeys.add_passkey")}
              </LoadingSwap>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Single shared Edit Passkey Dialog */}
      <Dialog
        open={Boolean(editingPasskey)}
        onOpenChange={(open) => {
          if (!open) setEditingPasskey(null);
        }}
      >
        <DialogContent className="rounded-xl p-6 sm:max-w-md border border-border/70 shadow-sm">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-base font-medium">
              {tran("security.passkeys.edit_passkey_title")}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              {tran("security.passkeys.passkey_name")}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 py-2">
            <Label
              htmlFor="edit-passkey-name"
              className="text-xs font-medium text-muted-foreground"
            >
              {tran("security.passkeys.passkey_name")}
            </Label>
            <Input
              id="edit-passkey-name"
              value={editingPasskey?.name ?? ""}
              onChange={(e) =>
                setEditingPasskey((prev) =>
                  prev ? { ...prev, name: e.target.value } : null
                )
              }
              className="h-10 rounded-lg border-border/70 text-sm"
              autoFocus
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingPasskey(null)}
              className="h-9 rounded-lg px-4 text-sm font-medium"
            >
              {tran("common.cancel")}
            </Button>
            <Button
              type="button"
              onClick={handleUpdatePasskey}
              disabled={isUpdating || !editingPasskey?.name.trim()}
              className="h-9 rounded-lg px-4 text-sm font-medium cursor-pointer"
            >
              <LoadingSwap isLoading={isUpdating}>
                {tran("common.save")}
              </LoadingSwap>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
