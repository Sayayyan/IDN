import { getLocale } from "@/services/locale";
import { serverFetch } from "@/services/server";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminTable, type AdminTableColumn } from "@/components/admin/admin-table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { UserActions } from "@/features/admin/user-actions";
import type { AdminUser, ApiResponse } from "@/types";

export default async function AdminUsersPage() {
  const locale = await getLocale();
  const isId = locale === "id";
  const users = await serverFetch<ApiResponse<AdminUser[]>>("/admin/users").catch(
    () => null
  );
  const rows = users?.data ?? [];

  const columns: AdminTableColumn<AdminUser>[] = [
    {
      header: isId ? "Nama" : "Name",
      cell: (u) => (
        <div className="flex flex-col">
          <span className="font-medium text-fg">{u.name}</span>
          <span className="text-xs text-text-muted">{u.email}</span>
        </div>
      ),
    },
    {
      header: isId ? "Peran" : "Role",
      cell: (u) => (
        <Badge variant={u.role === "admin" ? "primary" : "default"}>
          {u.role === "admin" ? "Admin" : "User"}
        </Badge>
      ),
    },
    {
      header: "XP",
      hideOnMobile: true,
      cell: (u) => <span className="text-text-muted">{u.xpTotal}</span>,
    },
    {
      header: isId ? "Level" : "Level",
      hideOnMobile: true,
      cell: (u) => <span className="text-text-muted">{u.level}</span>,
    },
    {
      header: isId ? "Pelajaran" : "Lessons",
      hideOnMobile: true,
      cell: (u) => <span className="text-text-muted">{u.lessonsCompleted}</span>,
    },
    {
      header: isId ? "Perjalanan" : "Journeys",
      hideOnMobile: true,
      cell: (u) => <span className="text-text-muted">{u.journeysCompleted}</span>,
    },
    {
      header: isId ? "Aksi" : "Actions",
      cell: (u) => <UserActions user={u} isId={isId} />,
    },
  ];

  return (
    <div className="flex w-full flex-col">
      <AdminPageHeader
        eyebrow="CultureBridge CMS"
        title={isId ? "Pengguna" : "Users"}
        description={
          isId
            ? "Tinjau pembelajar, peran akses, dan aktivitas mereka di platform."
            : "Review learners, their access roles, and platform activity."
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          title={isId ? "Belum ada pengguna" : "No users yet"}
          description={
            isId
              ? "Pengguna terdaftar akan muncul di sini."
              : "Registered users will appear here."
          }
        />
      ) : (
        <AdminTable columns={columns} rows={rows} rowKey={(u) => u.id} />
      )}
    </div>
  );
}
