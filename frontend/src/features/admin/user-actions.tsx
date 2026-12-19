"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Dialog } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { adminApi } from "@/services/admin";
import { ApiError } from "@/services/api";
import type { AdminUser } from "@/types";

interface UserActionsProps {
  user: AdminUser;
  isId: boolean;
}

export function UserActions({ user, isId }: UserActionsProps) {
  const router = useRouter();
  const [roleOpen, setRoleOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [xpOpen, setXpOpen] = useState(false);
  const [role, setRole] = useState(user.role);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleRoleChange = async () => {
    setError("");
    setBusy(true);
    try {
      await adminApi.updateUser(user.id, { role });
      router.refresh();
      setRoleOpen(false);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to update role.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setError("");
    setBusy(true);
    try {
      await adminApi.deleteUser(user.id);
      router.refresh();
      setDeleteOpen(false);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to delete user.");
      setBusy(false);
    }
  };

  const handleRecalcXp = async () => {
    setError("");
    setBusy(true);
    try {
      await adminApi.recalculateXp(user.id);
      router.refresh();
      setXpOpen(false);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Failed to recalculate XP.");
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        variant="ghost"
        onClick={() => {
          setRole(user.role);
          setRoleOpen(true);
        }}
      >
        {isId ? "Peran" : "Role"}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => setXpOpen(true)}
      >
        {isId ? "Hitung XP" : "Recalc XP"}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className="text-danger hover:text-danger"
        onClick={() => setDeleteOpen(true)}
      >
        {isId ? "Hapus" : "Delete"}
      </Button>

      <Dialog
        open={roleOpen}
        onClose={() => {
          setRoleOpen(false);
          setError("");
        }}
        title={isId ? "Ubah peran pengguna" : "Change user role"}
        description={isId ? `Pengguna: ${user.email}` : `User: ${user.email}`}
      >
        <div className="mt-4 space-y-4">
          <Select
            label={isId ? "Peran" : "Role"}
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value as typeof role)}
            options={[
              { value: "user", label: "User" },
              { value: "admin", label: "Admin" },
            ]}
          />
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setRoleOpen(false)}
              disabled={busy}
            >
              {isId ? "Batal" : "Cancel"}
            </Button>
            <Button onClick={handleRoleChange} isLoading={busy}>
              {isId ? "Simpan" : "Save"}
            </Button>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={xpOpen}
        onClose={() => {
          setXpOpen(false);
          setError("");
        }}
        title={isId ? "Hitung ulang XP" : "Recalculate XP"}
        description={
          isId
            ? `Sinkronkan ulang XP dan level ${user.email} dari buku besar XP.`
            : `Re-sync XP and level for ${user.email} from the XP ledger.`
        }
      >
        <div className="mt-4 space-y-4">
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setXpOpen(false)} disabled={busy}>
              {isId ? "Batal" : "Cancel"}
            </Button>
            <Button onClick={handleRecalcXp} isLoading={busy}>
              {isId ? "Hitung ulang" : "Recalculate"}
            </Button>
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        title={isId ? "Hapus pengguna" : "Delete user"}
        description={
          isId
            ? `Hapus "${user.email}"? Semua data progres akan ikut terhapus. Tindakan ini tidak dapat dibatalkan.`
            : `Delete "${user.email}"? All progress data will be removed. This cannot be undone.`
        }
        confirmLabel={isId ? "Hapus" : "Delete"}
        cancelLabel={isId ? "Batal" : "Cancel"}
        onConfirm={handleDelete}
        onClose={() => {
          setDeleteOpen(false);
          setError("");
        }}
      />
    </div>
  );
}
