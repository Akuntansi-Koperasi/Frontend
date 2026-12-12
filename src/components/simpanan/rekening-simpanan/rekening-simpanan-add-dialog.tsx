import * as React from "react";
import { Loader2 } from "lucide-react";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface RekeningSimpananAddDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  anggotaOptions?: Array<{ id: number; nama: string }>;
  produkOptions?: Array<{ id: number; nama: string }>;
  onAdd: (payload: {
    anggota_id: number;
    produk_simpanan_id: number;
    suku_bunga_tahunan?: number;
  }) => Promise<boolean>;
}

export function RekeningSimpananAddDialog({
  open,
  onOpenChange,
  anggotaOptions,
  produkOptions,
  onAdd,
}: RekeningSimpananAddDialogProps) {
  const [anggotaId, setAnggotaId] = React.useState<string>("");
  const [produkId, setProdukId] = React.useState<string>("");
  const [bungaTahunan, setBungaTahunan] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  const isFormValid = React.useMemo(
    () => anggotaId !== "" && produkId !== "",
    [anggotaId, produkId],
  );

  const resetForm = React.useCallback(() => {
    setAnggotaId("");
    setProdukId("");
    setBungaTahunan("");
  }, []);

  const handleOpenChange = (val: boolean) => {
    if (!val) resetForm();
    onOpenChange(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isFormValid) {
      return;
    }

    setIsLoading(true);
    try {
      const success = await onAdd({
        anggota_id: Number(anggotaId),
        produk_simpanan_id: Number(produkId),
        suku_bunga_tahunan: bungaTahunan ? Number(bungaTahunan) : undefined,
      });
      if (success) {
        onOpenChange(false);
        resetForm();
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogForm onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {idSavingsAccount.dialogs.addTitle}
            </DialogTitle>
            <DialogDescription>
              {idSavingsAccount.dialogs.addDescription}
            </DialogDescription>
          </DialogHeader>

          <DialogBody className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="anggota" className="text-slate-600 font-medium">
                {idSavingsAccount.dialogs.memberRequiredLabel}
              </Label>
              <Select value={anggotaId} onValueChange={setAnggotaId}>
                <SelectTrigger
                  id="anggota"
                  className="h-auto min-h-12 cursor-pointer w-full px-4 py-3"
                >
                  <SelectValue
                    placeholder={idSavingsAccount.dialogs.memberPlaceholder}
                  />
                </SelectTrigger>
                <SelectContent>
                  {anggotaOptions?.map((anggota) => (
                    <SelectItem key={anggota.id} value={String(anggota.id)}>
                      {anggota.nama}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="produk" className="text-slate-600 font-medium">
                {idSavingsAccount.dialogs.productRequiredLabel}
              </Label>
              <Select value={produkId} onValueChange={setProdukId}>
                <SelectTrigger
                  id="produk"
                  className="h-auto min-h-12 cursor-pointer w-full px-4 py-3"
                >
                  <SelectValue
                    placeholder={idSavingsAccount.dialogs.productPlaceholder}
                  />
                </SelectTrigger>
                <SelectContent>
                  {produkOptions?.map((produk) => (
                    <SelectItem key={produk.id} value={String(produk.id)}>
                      {produk.nama}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="bunga" className="text-slate-600 font-medium">
                {idSavingsAccount.dialogs.interestLabel}
              </Label>
              <Input
                id="bunga"
                type="number"
                placeholder={idSavingsAccount.dialogs.interestPlaceholder}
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
              disabled={isLoading}
            >
              {idSavingsAccount.dialogs.cancel}
            </Button>
            <Button
              type="submit"
              className="md:w-[50%] w-full bg-slate-900 text-white hover:bg-slate-800 h-12"
              disabled={isLoading || !isFormValid}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {idSavingsAccount.dialogs.save}
            </Button>
          </DialogFooter>
        </DialogForm>
      </DialogContent>
    </Dialog>
  );
}
