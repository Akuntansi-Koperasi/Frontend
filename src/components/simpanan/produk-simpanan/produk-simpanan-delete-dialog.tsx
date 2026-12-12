import { AlertTriangle, Loader2 } from "lucide-react";
import type { ProdukSimpananRecord } from "./types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { idSavingsProduct } from "@/locales";

interface ProdukSimpananDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: number) => void;
  produk?: ProdukSimpananRecord;
  isDeleting?: boolean;
}

export function ProdukSimpananDeleteDialog({
  open,
  onOpenChange,
  onConfirm,
  produk,
  isDeleting = false,
}: ProdukSimpananDeleteDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-2 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
            <AlertDialogTitle>
              {idSavingsProduct.dialogs.deleteTitle}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription>
            {idSavingsProduct.dialogs.deleteDescription}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={isDeleting}
            className="md:w-[50%] w-full bg-slate-900 text-white hover:text-white hover:bg-slate-800 h-12 cursor-pointer"
          >
            {idSavingsProduct.dialogs.cancel}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={isDeleting}
            onClick={(e) => {
              e.preventDefault();
              if (produk !== undefined) onConfirm(produk.id);
            }}
            className="bg-rose-600 hover:bg-rose-700 md:w-[50%] w-full h-12 cursor-pointer"
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {idSavingsProduct.dialogs.deleting}
              </>
            ) : (
              idSavingsProduct.dialogs.deleteConfirm
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
