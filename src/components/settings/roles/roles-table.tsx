import * as React from "react";
import { flexRender } from "@tanstack/react-table";
import {
  getCoreRowModel,
  getSortedRowModel,
  useLegacyTable as useReactTable,
} from "@tanstack/react-table/legacy";
import { Link } from "@tanstack/react-router";
import { ArrowUpDown, Eye, Pencil, Trash2 } from "lucide-react";

import { RoleDeleteDialog } from "./role-delete-dialog";
import { RoleEditDialog } from "./role-edit-dialog";
import type { LegacyColumnDef as ColumnDef } from "@tanstack/react-table/legacy";
import type { SortingState } from "@tanstack/react-table";

import type { RoleRecord } from "./types";

import { DataTablePagination } from "@/components/data-table-pagination";
import { idRole } from "@/locales";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TableSkeleton } from "@/components/ui/table-skeleton";

interface RolesTableProps {
  data: Array<RoleRecord>;
  isLoading?: boolean;
  pagination: {
    pageIndex: number;
    pageSize: number;
    pageCount: number;
    total: number;
  };
  canManage?: boolean;
  canDelete?: boolean;
  onEdit: (payload: { id: number; name: string }) => Promise<boolean>;
  onDelete: (id: number) => Promise<boolean>;
  editErrors?: Partial<Record<string, Array<string>>> | null;
  onPageChange: (newPageIndex: number) => void;
  onPageSizeChange: (newPageSize: number) => void;
}

export function RolesTable({
  data,
  isLoading,
  pagination,
  canManage,
  canDelete,
  onEdit,
  onDelete,
  editErrors,
  onPageChange,
  onPageSizeChange,
}: RolesTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const hasRows = data.length > 0;
  const isInitialLoading = Boolean(isLoading) && !hasRows;

  const [roleToDelete, setRoleToDelete] = React.useState<RoleRecord | null>(
    null,
  );
  const [roleToEdit, setRoleToEdit] = React.useState<RoleRecord | null>(null);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handlePageChange = (newPageIndex: number) => {
    onPageChange(newPageIndex);
  };

  const handlePageSizeChange = (newPageSize: number) => {
    onPageSizeChange(newPageSize);
  };

  const columns: Array<ColumnDef<RoleRecord>> = [
    {
      id: "index",
      header: idRole.table.indexHeader,
      cell: ({ row }) => {
        const index =
          pagination.pageIndex * pagination.pageSize + row.index + 1;
        return (
          <span className="text-muted-foreground font-medium">{index}.</span>
        );
      },
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 hover:bg-transparent font-bold text-slate-900 justify-start cursor-pointer"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          {idRole.table.nameHeader}
          <ArrowUpDown className="ml-2 h-4 w-4 text-muted-foreground" />
        </Button>
      ),
      cell: ({ row }) => (
        <span className="font-semibold text-slate-900 text-sm">
          {row.original.name}
        </span>
      ),
    },
    {
      id: "permission",
      header: idRole.table.permissionHeader,
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          {canManage ? (
            <Button
              variant="ghost"
              size="icon"
              asChild
              className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50 cursor-pointer"
              title={idRole.table.permissionsTooltip}
            >
              <Link
                to="/settings/permissions/$roleId"
                params={{ roleId: String(row.original.id) }}
                search={{ page: 1, per_page: 10 }}
              >
                <Eye className="h-4 w-4" />
              </Link>
            </Button>
          ) : null}
        </div>
      ),
    },
    {
      id: "actions",
      header: idRole.table.actionsHeader,
      cell: ({ row }) => (
        <div className="flex items-center gap-2 justify-center">
          {canManage ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-amber-500 hover:text-amber-600 hover:bg-amber-50 cursor-pointer"
              onClick={() => setRoleToEdit(row.original)}
              title={idRole.table.editTooltip}
            >
              <Pencil className="h-4 w-4" />
            </Button>
          ) : null}

          {canDelete ? (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-rose-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
              onClick={() => setRoleToDelete(row.original)}
              title={idRole.table.deleteTooltip}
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
    getSortedRowModel: getSortedRowModel(),
    state: { sorting },
    onSortingChange: setSorting,
    manualPagination: true,
    pageCount: pagination.pageCount,
  });

  const handleDelete = async (id: number) => {
    setIsDeleting(true);
    try {
      const success = await onDelete(id);
      if (success) setRoleToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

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
                      if (index === 1) alignClass = "text-left";
                      return (
                        <TableHead
                          key={header.id}
                          className={`font-semibold text-slate-900 ${alignClass}`}
                        >
                          {flexRender(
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
                        if (index === 1) alignClass = "text-left";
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
                      className="h-24 text-center"
                    >
                      {idRole.table.empty}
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
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
            />
          )}
        </CardContent>
      </Card>

      <RoleEditDialog
        open={!!roleToEdit}
        onOpenChange={(isOpen) => !isOpen && setRoleToEdit(null)}
        role={roleToEdit}
        onEdit={async (payload) => {
          const success = await onEdit(payload);
          if (success) setRoleToEdit(null);
          return success;
        }}
        errors={editErrors}
      />

      <RoleDeleteDialog
        open={!!roleToDelete}
        onOpenChange={(isOpen) => !isOpen && setRoleToDelete(null)}
        role={roleToDelete}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
      />
    </>
  );
}
