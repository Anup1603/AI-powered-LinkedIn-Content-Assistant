"use client";

import { Loader2, Pencil, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EditActionsProps {
  isEditing: boolean;
  isSaving: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  editLabel?: string;
  saveLabel?: string;
  /** When false, the Save button is disabled (e.g. nothing changed / invalid). */
  canSave?: boolean;
}

/**
 * Consistent View -> Edit -> Save/Cancel control for settings cards.
 * Shows a single "Edit" button until editing, then "Save" + "Cancel".
 */
export function EditActions({
  isEditing,
  isSaving,
  onEdit,
  onCancel,
  onSave,
  editLabel = "Edit",
  saveLabel = "Save changes",
  canSave = true,
}: EditActionsProps) {
  if (!isEditing) {
    return (
      <Button variant="outline" onClick={onEdit}>
        <Pencil />
        {editLabel}
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        onClick={onSave}
        disabled={isSaving || !canSave}
        className="gradient-primary border-0 text-white"
      >
        {isSaving ? <Loader2 className="animate-spin" /> : <Save />}
        {isSaving ? "Saving…" : saveLabel}
      </Button>
      <Button variant="ghost" onClick={onCancel} disabled={isSaving}>
        <X />
        Cancel
      </Button>
    </div>
  );
}
