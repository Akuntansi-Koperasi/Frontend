import * as React from "react";

import type { RekeningSimpananRecord } from "./types";

import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogForm,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { idSavingsAccount } from "@/locales";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface RekeningSimpananEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rekening?: RekeningSimpananRecord;
  onEdit: (payload: {
    id: number;
    anggota_id: number;
    produk_simpanan_id: number;
    suku_bunga_tahunan?: number;
  }) => Promise<boolean>;
}

export function RekeningSimpananEditDialog({
  open,
  onOpenChange,
  rekening,
  onEdit,
}: RekeningSimpananEditDialogProps) {
  const [bungaTahunan, setBungaTahunan] = React.useState("");

  const isFormValid = React.useMemo(() => Boolean(rekening), [rekening]);

  React.useEffect(() => {
    if (rekening && open) {
      setBungaTahunan(rekening.bungaTahunan.toString());
    }
  }, [rekening, open]);

  const resetForm = React.useCallback(() => {
    setBungaTahunan("");
  }, []);

  const handleOpenChange = (val: boolean) => {
    if (!val) resetForm();
    onOpenChange(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!rekening) return;

    try {
      const success = await onEdit({
        id: rekening.id,
        anggota_id: rekening.anggotaId,
        produk_simpanan_id: rekening.produkId,
        suku_bunga_tahunan: bungaTahunan ? Number(bungaTahunan) : undefined,
      });
      if (success) {
        onOpenChange(false);
        resetForm();
      }
    } catch {
      // error handled by parent
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogForm onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {idSavingsAccount.dialogs.editTitle}
            </DialogTitle>
            <DialogDescription>
              {idSavingsAccount.dialogs.editDescription}
            </DialogDescription>
          </DialogHeader>

          <DialogBody className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label className="text-slate-600 font-medium">
                {idSavingsAccount.dialogs.memberLabel}
              </Label>
              <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="font-medium text-slate-900">
                  {rekening?.anggotaNama ?? "-"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {rekening?.anggotaEmail ?? ""}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label className="text-slate-600 font-medium">
                  {idSavingsAccount.dialogs.productLabel}
                </Label>
                <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 h-full">
                  <p className="font-medium text-slate-900">
                    {rekening?.produkNama ?? "-"}
                  </p>
                </div>
              </div>

              <div className="grid gap-2">
                <Label className="text-slate-600 font-medium">
                  {idSavingsAccount.dialogs.accountNumberLabel}
                </Label>
                <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-3 h-full">
                  <p className="font-medium text-slate-900">
                    {rekening?.nomorRekening ?? "-"}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-2">
              <Label
                htmlFor="bunga-edit"
                className="text-slate-600 font-medium"
              >
                {idSavingsAccount.dialogs.interestLabel}
              </Label>
              <Input
                id="bunga-edit"
                type="number"
                value={bungaTahunan}
                onChange={(e) => setBungaTahunan(e.target.value)}
                step="0.01"
                className="h-auto min-h-12 w-full px-4 py-3"
              />
            </div>
          </DialogBody>

          <DialogFooter>
            <Button
              type="button"
              variant="destructive"
              className="md:w-[50%] w-full h-12"
              onClick={() => handleOpenChange(false)}
            >
              {idSavingsAccount.dialogs.cancel}
            </Button>
            <Button
              type="submit"
              className="md:w-[50%] w-full bg-slate-900 text-white hover:bg-slate-800 h-12"
              disabled={!isFormValid}
            >
              {idSavingsAccount.dialogs.save}
            </Button>
          </DialogFooter>
        </DialogForm>
      </DialogContent>
    </Dialog>
  );
}
