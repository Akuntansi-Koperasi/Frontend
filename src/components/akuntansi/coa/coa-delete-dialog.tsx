import { useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import type { CoaRecord } from "./types";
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
import { getLocaleDictionary } from "@/locales";

interface CoaDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coa?: CoaRecord;
  onConfirm: (id: number) => Promise<boolean>;
}

export function CoaDeleteDialog({
  open,
  onOpenChange,
  coa,
  onConfirm,
}: CoaDeleteDialogProps) {
  const { chartOfAccount, shared } = getLocaleDictionary();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async (id: number) => {
    setIsDeleting(true);
    try {
      const success = await onConfirm(id);
      if (success) {
        onOpenChange(false);
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-2 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
            <AlertDialogTitle>
              {chartOfAccount.deleteDialog.title}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription>
            {chartOfAccount.deleteDialog.descriptionLine1}
            <br />
            {chartOfAccount.deleteDialog.descriptionLine2}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={isDeleting}
            className="md:w-[50%] w-full bg-slate-900 text-white hover:text-white hover:bg-slate-800 h-12 cursor-pointer"
          >
            {shared.actions.cancel}
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={isDeleting}
            onClick={(e) => {
              e.preventDefault();
              if (coa !== undefined) handleConfirm(coa.id);
            }}
            className="bg-rose-600 hover:bg-rose-700 md:w-[50%] w-full h-12 cursor-pointer"
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {shared.actions.deleting}
              </>
            ) : (
              chartOfAccount.deleteDialog.confirmButton
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
