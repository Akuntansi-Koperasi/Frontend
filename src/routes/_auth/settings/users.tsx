import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import type { UserFormErrors, UserParams } from "@/services/userService";
import {
  createUser,
  deleteUser,
  getUsers,
  updateUser,
} from "@/services/userService";
import { getAnggotaNoUserDropdown } from "@/services/anggotaService";
import { getRoleDropdown } from "@/services/roleService";
import { getPermissionAccess } from "@/services/permissionService";

import { UserAddDialog } from "@/components/settings/users/user-add-dialog";
import { UsersTable } from "@/components/settings/users/users-table";
import HeaderComp from "@/components/shared/header-comp";
import { SearchBar } from "@/components/shared/search-bar";
import { idUser } from "@/locales";

// ─── Search Params Schema ─────────────────────────────────────────────────────
const usersSearchSchema = z.object({
  page: z.number().int().positive().catch(1),
  per_page: z.number().int().positive().catch(10),
  search: z.string().optional(),
  role: z.enum(["admin", "employee"]).optional(),
});

export const Route = createFileRoute("/_auth/settings/users")({
  validateSearch: usersSearchSchema,
  component: RouteComponent,
});

// Data fetched from API via `getUsers`

// ─── Route Component ──────────────────────────────────────────────────────────
function RouteComponent() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const queryClient = useQueryClient();
  const { canView, canManage, canDelete } = useMemo(
    () => getPermissionAccess("users"),
    [],
  );

  if (!canView && !canManage && !canDelete) {
    throw notFound();
  }

  const { page, per_page, search: searchQuery } = search;

  const params: UserParams = {
    page,
    per_page,
    search: searchQuery?.trim() || undefined,
  };

  const getUsersFn = useServerFn(getUsers);
  const createUserFn = useServerFn(createUser);
  const updateUserFn = useServerFn(updateUser);
  const deleteUserFn = useServerFn(deleteUser);

  const usersQuery = useQuery({
    queryKey: ["users", params],
    queryFn: () => getUsersFn({ data: { params } }),
    staleTime: 1000 * 60 * 2,
    enabled: canView,
  });

  const anggotaDropdownQuery = useQuery({
    queryKey: ["anggota", "no-user-dropdown"],
    queryFn: getAnggotaNoUserDropdown,
    staleTime: 1000 * 60 * 10,
    enabled: canManage,
  });

  const roleDropdownQuery = useQuery({
    queryKey: ["role", "dropdown"],
    queryFn: getRoleDropdown,
    staleTime: 1000 * 60 * 10,
    enabled: canManage,
  });

  const createMutation = useMutation({
    mutationFn: ({ payload }: { payload: any }) =>
      createUserFn({ data: { payload } }),
    onSuccess: () => queryClient.invalidateQueries(),
  });
  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: any }) =>
      updateUserFn({ data: { id, payload } }),
    onSuccess: () => queryClient.invalidateQueries(),
  });
  const deleteMutation = useMutation({
    mutationFn: ({ id }: { id: number }) => deleteUserFn({ data: { id } }),
    onSuccess: () => queryClient.invalidateQueries(),
  });

  const total = usersQuery.data ? usersQuery.data.total : 0;
  const pageCount = usersQuery.data
    ? Math.max(1, Math.ceil(usersQuery.data.total / usersQuery.data.per_page))
    : 1;
  const pageIndex = Math.max(page - 1, 0);

  const pagination = {
    pageIndex,
    pageSize: per_page,
    pageCount,
    total,
  };

  const [open, setOpen] = useState(false);
  const [addErrors, setAddErrors] = useState<UserFormErrors>(null);
  const [editErrors, setEditErrors] = useState<UserFormErrors>(null);

  const normalizeApiErrors = (
    err: any,
    fallbackMessage: string,
  ): UserFormErrors => {
    const apiErrors = err?.apiErrors ?? err?.errors ?? {};
    const message = err?.message ?? fallbackMessage;

    return {
      ...apiErrors,
      general: apiErrors.general?.length ? apiErrors.general : [message],
    };
  };

  const handleSearchChange = (value: string) => {
    navigate({
      to: "/settings/users",
      search: (prev: any) => ({
        ...prev,
        search: value === "" ? undefined : value,
        page: 1,
      }),
      replace: true,
    });
  };
  const handleAdd = async (payload: {
    anggota_id: number;
    role_id: number;
  }) => {
    try {
      await createMutation.mutateAsync({ payload });
      setAddErrors(null);
      toast.success(idUser.toasts.createSuccess);
      return true;
    } catch (err: any) {
      const apiErr = normalizeApiErrors(err, idUser.toasts.createError);
      setAddErrors(apiErr);
      toast.error(err?.message ?? idUser.toasts.createError);
      return false;
    }
  };

  const handleEdit = async ({
    id,
    role_id,
  }: {
    id: number;
    role_id: number;
  }) => {
    try {
      await updateMutation.mutateAsync({ id, payload: { role_id } });
      setEditErrors(null);
      toast.success(idUser.toasts.updateSuccess);
      return true;
    } catch (err: any) {
      const apiErr = normalizeApiErrors(err, idUser.toasts.updateError);
      setEditErrors(apiErr);
      toast.error(err?.message ?? idUser.toasts.updateError);
      return false;
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success(idUser.toasts.deleteSuccess);
      return true;
    } catch (err: any) {
      toast.error(err?.message ?? idUser.toasts.deleteError);
      return false;
    }
  };

  return (
    <>
      <HeaderComp
        title={idUser.page.title}
        description={idUser.page.description}
        icon={<Plus />}
        actionLabel={canManage ? idUser.page.actionLabel : undefined}
        onAction={canManage ? () => setOpen(true) : undefined}
      />

      <UserAddDialog
        open={open}
        onOpenChange={(isOpen) => {
          setOpen(isOpen);
          if (!isOpen) setAddErrors(null);
        }}
        onCreate={handleAdd}
        errors={addErrors}
        anggotaOptions={anggotaDropdownQuery.data ?? []}
        roleOptions={roleDropdownQuery.data ?? []}
      />

      <SearchBar
        placeholder={idUser.page.searchPlaceholder}
        className="mb-4"
        value={searchQuery ?? ""}
        onChange={(event) => handleSearchChange(event.target.value)}
      />

      <UsersTable
        data={usersQuery.data?.data ?? []}
        isLoading={usersQuery.isLoading}
        pagination={pagination}
        canManage={canManage}
        canDelete={canDelete}
        onPageChange={(newPageIndex: number) => {
          navigate({
            to: "/settings/users",
            search: (prev: any) => ({ ...prev, page: newPageIndex + 1 }),
            replace: true,
          });
        }}
        onPageSizeChange={(newPageSize: number) => {
          navigate({
            to: "/settings/users",
            search: (prev: any) => ({
              ...prev,
              per_page: newPageSize,
              page: 1,
            }),
            replace: true,
          });
        }}
        onUpdate={handleEdit}
        onDelete={handleDelete}
        editErrors={editErrors}
        roleOptions={roleDropdownQuery.data ?? []}
      />
    </>
  );
}
