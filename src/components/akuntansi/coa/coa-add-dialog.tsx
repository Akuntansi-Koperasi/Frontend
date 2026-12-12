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

interface CoaAddDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (payload: {
    kategori_coa_id: number;
    nama: string;
    kode?: string;
    keterangan?: string;
  }) => Promise<boolean>;
  kategoriOptions?: Array<{ id: number; nama: string }>;
}

export function CoaAddDialog({
  open,
  onOpenChange,
  onAdd,
  kategoriOptions,
}: CoaAddDialogProps) {
  const { chartOfAccount, shared } = getLocaleDictionary();
  const [kode, setKode] = React.useState("");
  const [namaAkun, setNamaAkun] = React.useState("");
  const [kategoriId, setKategoriId] = React.useState<number | "">("");
  const [keterangan, setKeterangan] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  const isFormValid = React.useMemo(
    () => namaAkun.trim() !== "" && kategoriId !== "",
    [namaAkun, kategoriId],
  );

  const resetForm = React.useCallback(() => {
    setKode("");
    setNamaAkun("");
    setKategoriId("");
    setKeterangan("");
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
        kategori_coa_id: Number(kategoriId),
        nama: namaAkun.trim(),
        kode: kode.trim() || undefined,
        keterangan: keterangan.trim() || undefined,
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
              {chartOfAccount.addDialog.title}
            </DialogTitle>
            <DialogDescription>
              {chartOfAccount.addDialog.description}
            </DialogDescription>
          </DialogHeader>

          <DialogBody className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="kode-akun" className="text-slate-600 font-medium">
                {chartOfAccount.addDialog.codeLabel}{" "}
                <span className="text-slate-400 font-normal">
                  {chartOfAccount.addDialog.codeHint}
                </span>
              </Label>
              <Input
                id="kode-akun"
                type="text"
                value={kode}
                onChange={(e) => setKode(e.target.value)}
                className="h-auto min-h-12 w-full px-4 py-3"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="nama-akun" className="text-slate-600 font-medium">
                {chartOfAccount.addDialog.nameLabel}{" "}
                <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nama-akun"
                type="text"
                value={namaAkun}
                onChange={(e) => setNamaAkun(e.target.value)}
                className="h-auto min-h-12 w-full px-4 py-3"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="kategori" className="text-slate-600 font-medium">
                {chartOfAccount.addDialog.categoryLabel}{" "}
                <span className="text-red-500">*</span>
              </Label>
              <Select
                value={kategoriId !== "" ? String(kategoriId) : ""}
                onValueChange={(v) => setKategoriId(Number(v))}
              >
                <SelectTrigger
                  id="kategori"
                  className="h-auto min-h-12 cursor-pointer w-full px-4 py-3"
                >
                  <SelectValue
                    placeholder={chartOfAccount.addDialog.categoryPlaceholder}
                  />
                </SelectTrigger>
                <SelectContent>
                  {kategoriOptions?.map((opt) => (
                    <SelectItem key={opt.id} value={String(opt.id)}>
                      {opt.nama}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label
                htmlFor="keterangan"
                className="text-slate-600 font-medium"
              >
                {chartOfAccount.addDialog.descriptionLabel}
              </Label>
              <Input
                id="keterangan"
                type="text"
                placeholder={chartOfAccount.addDialog.descriptionPlaceholder}
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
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
              {shared.actions.cancel}
            </Button>
            <Button
              type="submit"
              className="md:w-[50%] w-full bg-slate-900 text-white hover:bg-slate-800 h-12"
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
