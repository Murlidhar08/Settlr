"use client";

import {
  useDeleteAppConfigEntry,
  useUpsertAppConfigEntry,
} from "@/hooks/queries/admin";
import { APP_CONFIG_KEYS, type AppConfigEntry } from "@/types";
import { useMemo, useState } from "react";
import { toast } from "@/lib/utils/toast";

const CORE_KEYS = new Set<string>(Object.values(APP_CONFIG_KEYS));

export function useAppConfigRegistry(entries: AppConfigEntry[]) {
  const upsertMutation = useUpsertAppConfigEntry();
  const deleteMutation = useDeleteAppConfigEntry();

  const [search, setSearch] = useState("");
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingValue, setEditingValue] = useState("");

  const filteredEntries = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matched = !query
      ? entries
      : entries.filter(
          (entry) =>
            entry.id.toLowerCase().includes(query) ||
            (entry.value ?? "").toLowerCase().includes(query)
        );

    return [...matched].sort((a, b) => a.id.localeCompare(b.id));
  }, [entries, search]);

  const groupedEntries = useMemo(() => {
    const groups = new Map<string, AppConfigEntry[]>();

    for (const entry of filteredEntries) {
      const underscoreIndex = entry.id.indexOf("_");
      const group =
        underscoreIndex > 0 ? entry.id.slice(0, underscoreIndex) : "general";
      const list = groups.get(group);
      if (list) {
        list.push(entry);
      } else {
        groups.set(group, [entry]);
      }
    }

    return Array.from(groups.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([group, items]) => ({ group, items }));
  }, [filteredEntries]);

  const isCoreKey = (id: string) => CORE_KEYS.has(id);

  const startEditing = (entry: AppConfigEntry) => {
    setEditingId(entry.id);
    setEditingValue(entry.value ?? "");
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingValue("");
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    try {
      await upsertMutation.mutateAsync({
        id: editingId,
        value: editingValue === "" ? null : editingValue,
      });
      toast.success(`Updated config "${editingId}"`);
      cancelEditing();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update config entry"
      );
    }
  };

  const handleAddEntry = async () => {
    const trimmedKey = newKey.trim();
    if (!trimmedKey) {
      toast.error("Config key (id) is required");
      return;
    }

    try {
      await upsertMutation.mutateAsync({
        id: trimmedKey,
        value: newValue === "" ? null : newValue,
      });
      toast.success(`Saved config "${trimmedKey}"`);
      setNewKey("");
      setNewValue("");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save config entry"
      );
    }
  };

  const handleDeleteEntry = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success(`Deleted config "${id}"`);
      if (editingId === id) {
        cancelEditing();
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete config entry"
      );
    }
  };

  return {
    search,
    setSearch,
    filteredEntries,
    groupedEntries,
    newKey,
    setNewKey,
    newValue,
    setNewValue,
    editingId,
    editingValue,
    setEditingValue,
    isCoreKey,
    startEditing,
    cancelEditing,
    handleSaveEdit,
    handleAddEntry,
    handleDeleteEntry,
    isSaving: upsertMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
}
