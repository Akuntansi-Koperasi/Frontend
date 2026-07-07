export type { RekeningSimpananRecord } from "@/services/rekeningSimpananService";

export type RekeningTransaction = {
  id: number;
  rekeningId: number;
  tanggal: string;
  jenis: "Setoran" | "Penarikan" | "Koreksi";
  keterangan: string;
  debit: number;
  kredit: number;
  saldo: number;
};

export const MOCK_REKENING_TRANSACTIONS: Array<RekeningTransaction> = [
  {
    id: 1,
    rekeningId: 1,
    tanggal: "2026-03-03",
    jenis: "Setoran",
    keterangan: "Open shift - transfer float kasir dari bank",
    debit: 100000,
    kredit: 0,
    saldo: 100000,
  },
  {
    id: 2,
    rekeningId: 1,
    tanggal: "2026-03-03",
    jenis: "Setoran",
    keterangan: "Penjualan retail tunai barang sendiri",
    debit: 160000,
    kredit: 0,
    saldo: 260000,
  },
  {
    id: 3,
    rekeningId: 1,
    tanggal: "2026-03-12",
    jenis: "Setoran",
    keterangan: "Penjualan retail tunai barang sendiri",
    debit: 115000,
    kredit: 0,
    saldo: 375000,
  },
  {
    id: 4,
    rekeningId: 1,
    tanggal: "2026-03-12",
    jenis: "Penarikan",
    keterangan: "Setoran tutup shift (Retail)",
    debit: 0,
    kredit: 115000,
    saldo: 260000,
  },
  {
    id: 5,
    rekeningId: 1,
    tanggal: "2026-03-12",
    jenis: "Koreksi",
    keterangan: "Something terlipa",
    debit: 25000,
    kredit: 0,
    saldo: 285000,
  },
];
