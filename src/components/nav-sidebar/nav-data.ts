import {
  Banknote,
  Coins,
  FileMinus,
  FileText,
  HandCoins,
  House,
  School,
  Settings,
  Store,
  Wallet,
} from "lucide-react";

export const navItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: House,
  },
  {
    title: "Simpan Pinjam",
    icon: Coins,
    items: [
      {
        title: "Transaksi Anggota",
        url: "/simpan-pinjam/transaksi-anggota",
      },
      {
        title: "Laporan Transaksi",
        url: "/simpan-pinjam/laporan-transaksi",
      },
    ],
  },
  {
    title: "Simpanan",
    icon: Wallet,
    items: [
      {
        title: "Produk Simpanan",
        url: "/simpanan/produk-simpanan",
        permission_class: "savings_products",
      },
      {
        title: "Rekening Simpanan",
        url: "/simpanan/rekening-simpanan",
        permission_class: "savings_accounts",
      },
      {
        title: "Tagihan",
        url: "/simpanan/tagihan",
      },
    ],
  },
  {
    title: "Pinjaman",
    icon: HandCoins,
    items: [
      {
        title: "Produk Pinjaman",
        url: "/pinjaman/produk-pinjaman",
        permission_class: "loan_products",
      },
      {
        title: "Pengajuan Pinjaman",
        url: "/pinjaman/pengajuan-pinjaman",
      },
      {
        title: "Tagihan",
        url: "/pinjaman/tagihan",
      },
    ],
  },
  {
    title: "Gerai / Retail",
    url: "/gerai-retail",
    icon: School,
  },
  {
    title: "Laporan Retail",
    url: "/laporan-retail",
    icon: FileText,
  },
  {
    title: "Akuntansi",
    icon: Banknote,
    items: [
      {
        title: "Buku Besar",
        url: "/akuntansi/buku-besar",
      },
      {
        title: "Tutup Buku",
        url: "/akuntansi/tutup-buku",
      },
      {
        title: "Transaksi Umum",
        url: "/akuntansi/transaksi-umum",
      },
      {
        title: "COA",
        url: "/akuntansi/coa",
        permission_class: "chart_of_accounts",
      },
    ],
  },
  {
    title: "Laporan Akuntansi",
    url: "/laporan-akuntansi",
    icon: FileMinus,
  },
  {
    title: "Koperasi",
    icon: Store,
    items: [
      {
        title: "Anggota",
        url: "/koperasi/anggota",
        permission_class: "members",
      },
      {
        title: "Pengurus Koperasi",
        url: "/koperasi/pengurus",
        permission_class: "officers",
      },
      {
        title: "Pengaturan Jabatan",
        url: "/koperasi/jabatan",
        permission_class: "positions",
      },
    ],
  },
  {
    title: "Pengaturan",
    icon: Settings,
    items: [
      {
        title: "Pengguna",
        url: "/settings/users",
        permission_class: "users",
      },
      {
        title: "Peran",
        url: "/settings/roles",
        permission_class: "roles",
      },
      {
        title: "Migrasi",
        url: "/settings/migration",
      },
    ],
  },
];
