import { AlertTriangle, Loader2 } from "lucide-react";

import type { JabatanRecord } from "./types";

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
import { idPosition } from "@/locales";

interface JabatanDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jabatan: JabatanRecord | null;
  onConfirm: (id: number) => void;
  isDeleting: boolean;
}

export function JabatanDeleteDialog({
  open,
  onOpenChange,
  jabatan,
  onConfirm,
  isDeleting,
}: JabatanDeleteDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-2 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
            <AlertDialogTitle>
              {idPosition.dialogs.deleteTitle}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription>
            {idPosition.dialogs.deleteDesc(jabatan?.nama)}{" "}
            {idPosition.dialogs.deleteWarning}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={isDeleting}
            className="md:w-[50%] w-full bg-slate-900 text-white hover:text-white hover:bg-slate-800 h-12 cursor-pointer"
          >
            {idPosition.dialogs.cancel}
          </AlertDialogCancel>
          <AlertDialogAction
            className="bg-rose-600 hover:bg-rose-700 md:w-[50%] w-full h-12 cursor-pointer"
            onClick={(e) => {
              e.preventDefault();
              if (jabatan) onConfirm(jabatan.id);
            }}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {idPosition.dialogs.deleting}
              </>
            ) : (
              idPosition.dialogs.deleteConfirm
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
