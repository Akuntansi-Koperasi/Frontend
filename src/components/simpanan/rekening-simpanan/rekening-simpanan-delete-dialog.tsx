import { AlertTriangle, Loader2 } from "lucide-react";
import type { RekeningSimpananRecord } from "./types";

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
import { idSavingsAccount } from "@/locales";

interface RekeningSimpananDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rekening?: RekeningSimpananRecord;
  onConfirm: (id: number) => void;
  isDeleting?: boolean;
}

export function RekeningSimpananDeleteDialog({
  open,
  onOpenChange,
  rekening,
  onConfirm,
  isDeleting = false,
}: RekeningSimpananDeleteDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-2 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
            <AlertDialogTitle>
              {idSavingsAccount.dialogs.deleteTitle}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription>
            {idSavingsAccount.dialogs.deleteDescription}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={isDeleting}
            className="md:w-[50%] w-full bg-slate-900 text-white hover:text-white hover:bg-slate-800 h-12 cursor-pointer"
          >
            {idSavingsAccount.dialogs.cancel}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={isDeleting}
            onClick={(e) => {
              e.preventDefault();
              if (rekening !== undefined) onConfirm(rekening.id);
            }}
            className="bg-rose-600 hover:bg-rose-700 md:w-[50%] w-full h-12 cursor-pointer"
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {idSavingsAccount.dialogs.deleting}
              </>
            ) : (
              idSavingsAccount.dialogs.deleteConfirm
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
