import * as React from "react";
import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";

import type { JabatanParams } from "@/services/jabatanService";
import HeaderComp from "@/components/shared/header-comp";
import { SearchBar } from "@/components/shared/search-bar";
import { getPermissionAccess } from "@/services/permissionService";
import { idPosition } from "@/locales";

import { JabatanTable } from "@/components/koperasi/jabatan/jabatan-table";
import {
  createJabatan,
  deleteJabatan,
  getJabatanList,
  updateJabatan,
} from "@/services/jabatanService";

const jabatanSearchSchema = z.object({
  page: z.number().int().positive().catch(1),
  per_page: z.number().int().positive().catch(10),
  search: z.string().optional(),
});

export const Route = createFileRoute("/_auth/koperasi/jabatan")({
  validateSearch: jabatanSearchSchema,
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const page = search.page;
  const perPage = search.per_page;
  const searchQuery = (search.search ?? "").trim();

  const queryClient = useQueryClient();
  const { canView, canManage, canDelete } = React.useMemo(
    () => getPermissionAccess("positions"),
    [],
  );
  if (!canView && !canManage && !canDelete) {
    throw notFound();
  }

  const [addOpen, setAddOpen] = React.useState(false);
  const [addErrors, setAddErrors] = React.useState<Partial<
    Record<string, Array<string>>
  > | null>(null);
  const [editErrors, setEditErrors] = React.useState<Partial<
    Record<string, Array<string>>
  > | null>(null);

  const getJabatanListFn = useServerFn(getJabatanList);
  const createJabatanFn = useServerFn(createJabatan);
  const updateJabatanFn = useServerFn(updateJabatan);
  const deleteJabatanFn = useServerFn(deleteJabatan);

  const params: JabatanParams = {
    page,
    per_page: perPage,
    search: searchQuery || undefined,
  };

  const { data, isLoading } = useQuery<any>({
    queryKey: ["jabatan", params],
    queryFn: () => getJabatanListFn({ data: { params } }),
    staleTime: 1000 * 60 * 2,
    enabled: canView,
  });

  const createMutation = useMutation({
    mutationFn: ({ payload }: { payload: any }) =>
      createJabatanFn({ data: { payload } }),
    onSuccess: () => queryClient.invalidateQueries(),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: any }) =>
      updateJabatanFn({ data: { id, payload } }),
    onSuccess: () => queryClient.invalidateQueries(),
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id }: { id: number }) => deleteJabatanFn({ data: { id } }),
    onSuccess: () => queryClient.invalidateQueries(),
  });

  const normalizeApiErrors = (
    err: any,
    fallbackMessage: string,
  ): Partial<Record<string, Array<string>>> => {
    const apiErrors = err?.apiErrors ?? err?.errors ?? {};
    const message = err?.message ?? fallbackMessage;

    return {
      ...apiErrors,
      general: apiErrors.general?.length ? apiErrors.general : [message],
    };
  };

  const pageIndex = Math.max(page - 1, 0);

  const pagination = {
    pageIndex,
    pageSize: perPage,
    pageCount: data ? Math.max(1, Math.ceil(data.total / data.per_page)) : 1,
    total: data?.total ?? 0,
  };

  const handleAdd = async (payload: {
    nama: string;
    kategori: string;
    multiple: boolean;
  }) => {
    try {
      await createMutation.mutateAsync({ payload });
      setAddErrors(null);
      toast.success(idPosition.toasts.createSuccess);
      return true;
    } catch (err: any) {
      setAddErrors(normalizeApiErrors(err, idPosition.toasts.createError));
      toast.error(err?.message ?? idPosition.toasts.createError);
      return false;
    }
  };

  const handleEdit = async (payload: {
    id: number;
    nama: string;
    kategori: string;
    multiple: boolean;
  }) => {
    try {
      await updateMutation.mutateAsync({
        id: payload.id,
        payload: {
          nama: payload.nama,
          kategori: payload.kategori,
          multiple: payload.multiple,
        },
      });
      setEditErrors(null);
      toast.success(idPosition.toasts.updateSuccess);
      return true;
    } catch (err: any) {
      setEditErrors(normalizeApiErrors(err, idPosition.toasts.updateError));
      toast.error(err?.message ?? idPosition.toasts.updateError);
      return false;
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success(idPosition.toasts.deleteSuccess);
    } catch (err: any) {
      toast.error(err?.message ?? idPosition.toasts.deleteError);
    }
  };

  const handlePageChange = (newPageIndex: number) => {
    navigate({
      to: "/koperasi/jabatan",
      search: (prev: any) => ({ ...prev, page: newPageIndex + 1 }),
      replace: true,
    });
  };

  const handlePageSizeChange = (newPageSize: number) => {
    navigate({
      to: "/koperasi/jabatan",
      search: (prev: any) => ({ ...prev, per_page: newPageSize, page: 1 }),
      replace: true,
    });
  };

  const handleSearchChange = (value: string) => {
    navigate({
      to: "/koperasi/jabatan",
      search: (prev: any) => ({
        ...prev,
        search: value === "" ? undefined : value,
        page: 1,
      }),
      replace: true,
    });
  };

  return (
    <>
      <HeaderComp
        title={idPosition.page.title}
        description={idPosition.page.description}
        icon={<Plus />}
        actionLabel={canManage ? idPosition.page.actionLabel : undefined}
        onAction={canManage ? () => setAddOpen(true) : undefined}
      />

      <SearchBar
        placeholder={idPosition.page.searchPlaceholder}
        className="mb-4"
        value={search.search ?? ""}
        onChange={(event) => handleSearchChange(event.target.value)}
      />

      <JabatanTable
        data={data?.data ?? []}
        isLoading={isLoading}
        pagination={pagination}
        canManage={canManage}
        canDelete={canDelete}
        addOpen={addOpen}
        onAddOpenChange={(isOpen: boolean) => {
          setAddOpen(isOpen);
          if (!isOpen) setAddErrors(null);
        }}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={(id) => handleDelete(id)}
        onPageChange={handlePageChange}
        onPageSizeChange={handlePageSizeChange}
        addErrors={addErrors}
        editErrors={editErrors}
        onEditClose={() => setEditErrors(null)}
      />
    </>
  );
}
