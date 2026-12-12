import { useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import type { AnggotaRecord } from "./types";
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
import { idMember } from "@/locales";

interface AnggotaDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  anggota: AnggotaRecord | null;
  onConfirm: (id: number) => Promise<boolean>;
}

export function AnggotaDeleteDialog({
  open,
  onOpenChange,
  anggota,
  onConfirm,
}: AnggotaDeleteDialogProps) {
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
            <AlertDialogTitle>{idMember.dialogs.deleteTitle}</AlertDialogTitle>
          </div>
          <AlertDialogDescription>
            {idMember.dialogs.deleteDescription(anggota?.nama)}
            <br />
            {idMember.dialogs.deleteWarning}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={isDeleting}
            className="md:w-[50%] w-full bg-slate-900 text-white hover:text-white hover:bg-slate-800 h-12 cursor-pointer"
          >
            {idMember.dialogs.cancel}
          </AlertDialogCancel>
          <AlertDialogAction
            className="bg-rose-600 hover:bg-rose-700 md:w-[50%] w-full h-12 cursor-pointer"
            onClick={(e) => {
              e.preventDefault();
              if (anggota) handleConfirm(anggota.id);
            }}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {idMember.dialogs.deleting}
              </>
            ) : (
              idMember.dialogs.deleteConfirm
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
