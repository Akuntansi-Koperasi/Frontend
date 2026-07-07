import * as React from "react";
import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { RekeningSimpananTable } from "@/components/simpanan/rekening-simpanan/rekening-simpanan-table";
import { SearchBar } from "@/components/shared/search-bar";
import HeaderComp from "@/components/shared/header-comp";
import { TableSkeleton } from "@/components/ui/table-skeleton";

import {
  createRekeningSimpanan,
  deleteRekeningSimpanan,
  getAnggotaDropdown,
  getProdukSimpananDropdown,
  getRekeningSimpananList,
  updateRekeningSimpanan,
} from "@/services/rekeningSimpananService";
import { getPermissionAccess } from "@/services/permissionService";

const rekeningSimpananSearchSchema = z.object({
  page: z.number().int().positive().catch(1),
  per_page: z.number().int().positive().catch(10),
  search: z.string().optional(),
});

export const Route = createFileRoute("/_auth/simpanan/rekening-simpanan")({
  validateSearch: rekeningSimpananSearchSchema,
  component: RouteComponent,
});

function RouteComponent() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const queryClient = useQueryClient();
  const { canView, canManage, canDelete } = React.useMemo(
    () => getPermissionAccess("rekeningsimpanan"),
    [],
  );

  if (!canView && !canManage && !canDelete) {
    throw notFound();
  }

  const { page, per_page, search: searchQuery } = search;

  const params = { page, per_page, search: searchQuery?.trim() || undefined };

  const getRekeningSimpananListFn = useServerFn(getRekeningSimpananList);
  const createRekeningSimpananFn = useServerFn(createRekeningSimpanan);
  const updateRekeningSimpananFn = useServerFn(updateRekeningSimpanan);
  const deleteRekeningSimpananFn = useServerFn(deleteRekeningSimpanan);

  const rekeningQuery = useQuery({
    queryKey: ["rekening-simpanan", params],
    queryFn: () => getRekeningSimpananListFn({ data: { params } }),
    staleTime: 1000 * 60 * 2,
    enabled: canView,
  });

  const anggotaQuery = useQuery({
    queryKey: ["anggota-dropdown"],
    queryFn: getAnggotaDropdown,
    staleTime: 1000 * 60 * 10,
    enabled: canManage,
  });

  const produkQuery = useQuery({
    queryKey: ["produk-simpanan-dropdown"],
    queryFn: getProdukSimpananDropdown,
    staleTime: 1000 * 60 * 10,
    enabled: canManage,
  });

  const createMutation = useMutation({
    mutationFn: ({ payload }: { payload: any }) =>
      createRekeningSimpananFn({ data: { payload } }),
    onSuccess: () => queryClient.invalidateQueries(),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: any }) =>
      updateRekeningSimpananFn({ data: { id, payload } }),
    onSuccess: () => queryClient.invalidateQueries(),
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id }: { id: number }) =>
      deleteRekeningSimpananFn({ data: { id } }),
    onSuccess: () => queryClient.invalidateQueries(),
  });

  const total = rekeningQuery.data?.total ?? 0;
  const pageCount = rekeningQuery.data?.last_page ?? 1;
  const pageIndex = Math.max(page - 1, 0);

  const pagination = {
    pageIndex,
    pageSize: per_page,
    pageCount,
    total,
  };

  const [addOpen, setAddOpen] = React.useState(false);

  const handleSearchChange = (value: string) => {
    navigate({
      to: "/simpanan/rekening-simpanan",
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
    produk_simpanan_id: number;
    suku_bunga_tahunan?: number;
  }) => {
    try {
      await createMutation.mutateAsync({ payload });
      toast.success("Rekening simpanan berhasil ditambahkan");
      setAddOpen(false);
      return true;
    } catch (err: any) {
      toast.error(err?.message ?? "Gagal menambahkan rekening simpanan");
      return false;
    }
  };

  const handleEdit = async (payload: {
    id: number;
    anggota_id: number;
    produk_simpanan_id: number;
    suku_bunga_tahunan?: number;
  }) => {
    try {
      await updateMutation.mutateAsync({ id: payload.id, payload });
      toast.success("Rekening simpanan berhasil diperbarui");
      return true;
    } catch (err: any) {
      toast.error(err?.message ?? "Gagal memperbarui rekening simpanan");
      return false;
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Rekening simpanan berhasil dihapus");
      return true;
    } catch (err: any) {
      toast.error(err?.message ?? "Gagal menghapus rekening simpanan");
      return false;
    }
  };

  const handlePageChange = (newPageIndex: number) => {
    navigate({
      to: "/simpanan/rekening-simpanan",
      search: (prev: any) => ({ ...prev, page: newPageIndex + 1 }),
      replace: true,
    });
  };

  const handlePageSizeChange = (newPageSize: number) => {
    navigate({
      to: "/simpanan/rekening-simpanan",
      search: (prev: any) => ({ ...prev, per_page: newPageSize, page: 1 }),
      replace: true,
    });
  };

  return (
    <>
      {rekeningQuery.isLoading ? (
        <div className="flex flex-col gap-6">
          <div className="h-10 rounded-lg bg-slate-200 animate-pulse" />
          <div className="h-10 rounded-lg bg-slate-100 animate-pulse" />
          <div className="rounded-lg border-2 border-slate-200 bg-white overflow-hidden">
            <TableSkeleton columns={5} rows={10} />
          </div>
        </div>
      ) : (
        <>
          <HeaderComp
            title="Rekening Simpanan"
            description="Kelola rekening simpanan"
            icon={<Plus />}
            actionLabel={canManage ? "Tambah Rekening" : undefined}
            onAction={canManage ? () => setAddOpen(true) : undefined}
          />

          <SearchBar
            placeholder="Cari rekening simpanan..."
            className="mb-4"
            value={search.search ?? ""}
            onChange={(event) => handleSearchChange(event.target.value)}
          />

          <RekeningSimpananTable
            data={rekeningQuery.data?.data ?? []}
            pagination={pagination}
            canManage={canManage}
            canDelete={canDelete}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            onAdd={handleAdd}
            onEdit={handleEdit}
            onDelete={handleDelete}
            addOpen={addOpen}
            onAddOpenChange={setAddOpen}
            anggotaOptions={anggotaQuery.data ?? []}
            produkOptions={produkQuery.data ?? []}
          />
        </>
      )}
    </>
  );
}
