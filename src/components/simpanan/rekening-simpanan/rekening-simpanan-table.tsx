import * as React from "react";
import { flexRender } from "@tanstack/react-table";
import {
  getCoreRowModel,
  getSortedRowModel,
  useLegacyTable as useReactTable,
} from "@tanstack/react-table/legacy";
import { Eye, Pencil, Trash2 } from "lucide-react";

import { MOCK_REKENING_TRANSACTIONS } from "./types";
import { RekeningSimpananAddDialog } from "./rekening-simpanan-add-dialog";
import { RekeningSimpananDeleteDialog } from "./rekening-simpanan-delete-dialog";
import { RekeningSimpananEditDialog } from "./rekening-simpanan-edit-dialog";
import { RekeningSimpananTransactionsDialog } from "./rekening-simpanan-transactions-dialog";
import type { LegacyColumnDef as ColumnDef } from "@tanstack/react-table/legacy";
import type { SortingState } from "@tanstack/react-table";

import type { RekeningSimpananRecord, RekeningTransaction } from "./types";

import { DataTablePagination } from "@/components/data-table-pagination";
import { idSavingsAccount } from "@/locales";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TableSkeleton } from "@/components/ui/table-skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface RekeningSimpananTableProps {
  data: Array<RekeningSimpananRecord>;
  isLoading?: boolean;
  pagination: {
    pageIndex: number;
    pageSize: number;
    pageCount: number;
    total: number;
  };
  canManage?: boolean;
  canDelete?: boolean;
  onPageChange: (newPageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onAdd: (payload: {
    anggota_id: number;
    produk_simpanan_id: number;
    suku_bunga_tahunan?: number;
  }) => Promise<boolean>;
  onEdit: (payload: {
    id: number;
    anggota_id: number;
    produk_simpanan_id: number;
    suku_bunga_tahunan?: number;
  }) => Promise<boolean>;
  onDelete: (id: number) => Promise<boolean>;
  addOpen: boolean;
  onAddOpenChange: (open: boolean) => void;
  anggotaOptions?: Array<{ id: number; nama: string }>;
  produkOptions?: Array<{ id: number; nama: string }>;
}

const formatRupiah = (value: number) => `Rp ${value.toLocaleString("id-ID")}`;

export function RekeningSimpananTable({
  data,
  isLoading,
  pagination,
  canManage,
  canDelete,
  onPageChange,
  onPageSizeChange,
  onAdd,
  onEdit,
  onDelete,
  addOpen,
  onAddOpenChange,
  anggotaOptions,
  produkOptions,
}: RekeningSimpananTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);

  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [transactionsOpen, setTransactionsOpen] = React.useState(false);

  const [editing, setEditing] = React.useState<
    RekeningSimpananRecord | undefined
  >();
  const [deleting, setDeleting] = React.useState<
    RekeningSimpananRecord | undefined
  >();
  const [selectedRekening, setSelectedRekening] = React.useState<
    RekeningSimpananRecord | undefined
  >();

  const selectedTransactions = React.useMemo<Array<RekeningTransaction>>(
    () =>
      selectedRekening
        ? MOCK_REKENING_TRANSACTIONS.filter(
            (transaction) => transaction.rekeningId === selectedRekening.id,
          )
        : [],
    [selectedRekening],
  );

  const formattedSelectedTransactions = React.useMemo(() => {
    const formatMoney = (v: number) => `Rp ${v.toLocaleString("id-ID")}`;
    return selectedTransactions.map((t) => ({
      id: t.id,
      tanggal: new Date(t.tanggal).toISOString().slice(0, 10),
      jenis: t.jenis,
      keterangan: t.keterangan,
      debitDisplay: formatMoney(t.debit),
      kreditDisplay: formatMoney(t.kredit),
      saldoDisplay: formatMoney(t.saldo),
    }));
  }, [selectedTransactions]);

  const finalSaldoDisplay = React.useMemo(() => {
    if (!selectedTransactions.length) return `Rp 0`;
    const last = selectedTransactions[selectedTransactions.length - 1];
    return `Rp ${last.saldo.toLocaleString("id-ID")}`;
  }, [selectedTransactions]);

  const handleDeleteConfirm = async (id: number): Promise<boolean> => {
    try {
      const success = await onDelete(id);
      if (success) {
        setDeleteOpen(false);
        setDeleting(undefined);
      }
      return success;
    } catch {
      return false;
    }
  };

  const columns: Array<ColumnDef<RekeningSimpananRecord>> = [
    {
      id: "index",
      header: () => (
        <div className="text-center font-semibold text-slate-900">
          {idSavingsAccount.table.indexHeader}
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center font-medium text-muted-foreground">
          {row.index + 1 + pagination.pageIndex * pagination.pageSize}.
        </div>
      ),
    },
    {
      id: "anggota",
      header: () => (
        <div className="font-semibold text-slate-900">
          {idSavingsAccount.table.memberHeader}
        </div>
      ),
      cell: ({ row }) => {
        const rekening = row.original;
        const fallback = rekening.anggotaNama
          ? rekening.anggotaNama
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()
          : "NA";

        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 border border-slate-200">
              <AvatarImage
                src={rekening.anggotaPhoto ?? undefined}
                alt={rekening.anggotaNama}
              />
              <AvatarFallback className="bg-orange-100 text-orange-600 font-medium">
                {fallback}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col text-left">
              <span className="font-semibold text-slate-900 text-sm">
                {rekening.anggotaNama}
              </span>
              <span className="text-xs text-muted-foreground">
                {rekening.anggotaEmail}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "produk",
      header: () => (
        <div className="font-semibold text-slate-900">
          {idSavingsAccount.table.productHeader}
        </div>
      ),
      accessorFn: (row) => row.produkNama,
      cell: ({ row }) => (
        <div className="font-medium text-slate-700">
          {row.original.produkNama}
        </div>
      ),
    },
    {
      accessorKey: "nomorRekening",
      header: () => (
        <div className="text-center font-semibold text-slate-900">
          {idSavingsAccount.table.accountNumberHeader}
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center font-medium text-slate-700">
          {row.original.nomorRekening}
        </div>
      ),
    },
    {
      accessorKey: "saldo",
      header: () => (
        <div className="text-center font-semibold text-slate-900">
          {idSavingsAccount.table.balanceHeader}
        </div>
      ),
      cell: ({ row }) => (
        <div className="text-center font-medium text-slate-700">
          {formatRupiah(row.original.saldo)}
        </div>
      ),
    },
    {
      id: "actions",
      header: () => (
        <div className="text-center font-semibold text-slate-900">
          {idSavingsAccount.table.actionsHeader}
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center gap-2 justify-center">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-blue-500 hover:text-blue-600 hover:bg-blue-50 cursor-pointer"
            onClick={() => {
              setSelectedRekening(row.original);
              setTransactionsOpen(true);
            }}
          >
            <Eye className="h-4 w-4" />
          </Button>

          {canManage ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-amber-500 hover:text-amber-600 hover:bg-amber-50 cursor-pointer"
              onClick={() => {
                setEditing(row.original);
                setEditOpen(true);
              }}
            >
              <Pencil className="h-4 w-4" />
            </Button>
          ) : null}

          {canDelete ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-rose-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
              onClick={() => {
                setDeleting(row.original);
                setDeleteOpen(true);
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          ) : null}
        </div>
      ),
    },
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    state: {
      sorting,
    },
  });

  const hasRows = table.getRowModel().rows.length > 0;
  const isInitialLoading = Boolean(isLoading) && !hasRows;

  return (
    <>
      <Card className="shadow-lg border-3 border-slate-200 p-0">
        <CardContent className="p-0">
          {isInitialLoading ? (
            <TableSkeleton columns={columns.length} />
          ) : (
            <Table>
              <TableHeader className="bg-slate-50/50">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="hover:bg-transparent"
                  >
                    {headerGroup.headers.map((header, index) => {
                      let alignClass = "text-center";
                      if (index === 1 || index === 2) alignClass = "text-left";

                      return (
                        <TableHead
                          key={header.id}
                          className={`font-semibold text-slate-900 ${alignClass}`}
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id} className="hover:bg-slate-50">
                      {row.getVisibleCells().map((cell, index) => {
                        let alignClass = "text-center";
                        if (index === 1 || index === 2)
                          alignClass = "text-left";

                        return (
                          <TableCell
                            key={cell.id}
                            className={`py-3 ${alignClass}`}
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext(),
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center text-muted-foreground"
                    >
                      {idSavingsAccount.table.empty}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}

          {!isInitialLoading && (
            <DataTablePagination
              pageIndex={pagination.pageIndex}
              pageCount={pagination.pageCount}
              pageSize={pagination.pageSize}
              onPageChange={onPageChange}
              onPageSizeChange={onPageSizeChange}
            />
          )}
        </CardContent>
      </Card>

      <RekeningSimpananAddDialog
        open={addOpen}
        onOpenChange={onAddOpenChange}
        onAdd={onAdd}
        anggotaOptions={anggotaOptions}
        produkOptions={produkOptions}
      />

      <RekeningSimpananEditDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        rekening={editing}
        onEdit={onEdit}
      />

      <RekeningSimpananDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        rekening={deleting}
        onConfirm={handleDeleteConfirm}
      />

      <RekeningSimpananTransactionsDialog
        open={transactionsOpen}
        onOpenChange={setTransactionsOpen}
        nomorRekening={selectedRekening?.nomorRekening}
        transactions={formattedSelectedTransactions}
        finalSaldoDisplay={finalSaldoDisplay}
      />
    </>
  );
}
