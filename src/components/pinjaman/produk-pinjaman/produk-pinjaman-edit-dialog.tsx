import * as React from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { JENIS_PINJAMAN, PERIODE_PINJAMAN } from "./types";
import type {
  JenisPinjaman,
  PeriodePinjaman,
  ProdukPinjamanRecord,
} from "./types";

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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getLocaleDictionary } from "@/locales";

interface ProdukPinjamanEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (payload: ProdukPinjamanRecord) => Promise<boolean>;
  produk?: ProdukPinjamanRecord;
  errors?: Partial<Record<string, Array<string>>> | null;
}

export function ProdukPinjamanEditDialog({
  open,
  onOpenChange,
  onEdit,
  produk,
  errors,
}: ProdukPinjamanEditDialogProps) {
  const { loanProduct, shared } = getLocaleDictionary();
  const [nama, setNama] = React.useState("");
  const [jenis, setJenis] = React.useState<JenisPinjaman>("Menurun");
  const [periode, setPeriode] = React.useState<PeriodePinjaman>("Harian");
  const [bunga, setBunga] = React.useState("");
  const [keterangan, setKeterangan] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  const generalError = errors?.general?.[0];
  const namaError = errors?.nama?.[0];
  const jenisError = errors?.type?.[0];
  const periodeError = errors?.periode_pinjaman?.[0];
  const bungaError = errors?.suku_bunga?.[0];
  const keteranganError = errors?.keterangan?.[0];

  const isFormValid = React.useMemo(
    () => nama.trim() !== "" && bunga.trim() !== "" && Boolean(produk),
    [bunga, nama, produk],
  );

  React.useEffect(() => {
    if (produk && open) {
      setNama(produk.nama);
      setJenis(produk.jenis);
      setPeriode(produk.periode);
      setBunga(produk.bunga.toString());
      setKeterangan(produk.keterangan);
    }
  }, [produk, open]);

  const resetForm = React.useCallback(() => {
    setNama("");
    setJenis("Menurun");
    setPeriode("Harian");
    setBunga("");
    setKeterangan("");
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!produk) return;

    if (!isFormValid) {
      toast.error(loanProduct.validation.requiredFields);
      return;
    }

    setIsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 350));
      const success = await onEdit({
        id: produk.id,
        nama: nama.trim(),
        jenis,
        periode,
        bunga: parseFloat(bunga),
        keterangan: keterangan.trim(),
      });
      if (success) {
        onOpenChange(false);
        resetForm();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (val: boolean) => {
    if (!val) resetForm();
    onOpenChange(val);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogForm onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              {loanProduct.editDialog.title}
            </DialogTitle>
            <DialogDescription>
              {loanProduct.editDialog.description}
            </DialogDescription>
          </DialogHeader>

          <DialogBody className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="nama" className="text-slate-600 font-medium">
                {loanProduct.editDialog.nameLabel}
              </Label>
              <Input
                id="nama"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder={loanProduct.editDialog.namePlaceholder}
                className="h-auto min-h-12 w-full px-4 py-3"
              />
              {namaError ? (
                <p className="text-sm text-destructive mt-1">{namaError}</p>
              ) : null}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="jenis" className="text-slate-600 font-medium">
                {loanProduct.editDialog.typeLabel}
              </Label>
              <Select
                value={jenis}
                onValueChange={(value) => setJenis(value as JenisPinjaman)}
              >
                <SelectTrigger
                  id="jenis"
                  className="h-auto min-h-12 cursor-pointer w-full px-4 py-3"
                >
                  <SelectValue
                    placeholder={loanProduct.editDialog.typePlaceholder}
                  />
                </SelectTrigger>
                <SelectContent>
                  {JENIS_PINJAMAN.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {jenisError ? (
                <p className="text-sm text-destructive mt-1">{jenisError}</p>
              ) : null}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="periode" className="text-slate-600 font-medium">
                {loanProduct.editDialog.periodLabel}
              </Label>
              <Select
                value={periode}
                onValueChange={(value) => setPeriode(value as PeriodePinjaman)}
              >
                <SelectTrigger
                  id="periode"
                  className="h-auto min-h-12 cursor-pointer w-full px-4 py-3"
                >
                  <SelectValue
                    placeholder={loanProduct.editDialog.periodPlaceholder}
                  />
                </SelectTrigger>
                <SelectContent>
                  {PERIODE_PINJAMAN.map((item) => (
                    <SelectItem key={item} value={item}>
                      {item}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {periodeError ? (
                <p className="text-sm text-destructive mt-1">{periodeError}</p>
              ) : null}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="bunga" className="text-slate-600 font-medium">
                {loanProduct.editDialog.interestLabel}
              </Label>
              <Input
                id="bunga"
                type="number"
                value={bunga}
                onChange={(e) => setBunga(e.target.value)}
                step="0.01"
                className="h-auto min-h-12 w-full px-4 py-3"
              />
              {bungaError ? (
                <p className="text-sm text-destructive mt-1">{bungaError}</p>
              ) : null}
            </div>

            <div className="grid gap-2">
              <Label
                htmlFor="keterangan"
                className="text-slate-600 font-medium"
              >
                {loanProduct.editDialog.descriptionLabel}
              </Label>
              <textarea
                id="keterangan"
                value={keterangan}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setKeterangan(e.target.value)
                }
                rows={3}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
              {keteranganError ? (
                <p className="text-sm text-destructive mt-1">
                  {keteranganError}
                </p>
              ) : null}
            </div>

            {generalError ? (
              <div className="flex items-center gap-2 p-3 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-md animate-in fade-in slide-in-from-top-1">
                <AlertCircle className="h-4 w-4" />
                {generalError}
              </div>
            ) : null}
          </DialogBody>

          <DialogFooter>
            <Button
              type="button"
              variant="destructive"
              className="md:w-[50%] w-full h-12 cursor-pointer"
              onClick={() => handleOpenChange(false)}
              disabled={isLoading}
            >
              {shared.actions.cancel}
            </Button>
            <Button
              type="submit"
              className="md:w-[50%] w-full bg-slate-900 text-white hover:bg-slate-800 h-12 cursor-pointer"
              disabled={isLoading || !isFormValid}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {shared.actions.save}
            </Button>
          </DialogFooter>
        </DialogForm>
      </DialogContent>
    </Dialog>
  );
}
