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
import { idNavigation } from "@/locales";

export const navItems = [
  {
    title: idNavigation.sidebar.items.dashboard,
    url: "/dashboard",
    icon: House,
  },
  {
    title: idNavigation.sidebar.items.simpanPinjam,
    icon: Coins,
    items: [
      {
        title: idNavigation.sidebar.items.transaksiAnggota,
        url: "/simpan-pinjam/transaksi-anggota",
      },
      {
        title: idNavigation.sidebar.items.laporanTransaksi,
        url: "/simpan-pinjam/laporan-transaksi",
      },
    ],
  },
  {
    title: idNavigation.sidebar.items.simpanan,
    icon: Wallet,
    items: [
      {
        title: idNavigation.sidebar.items.produkSimpanan,
        url: "/simpanan/produk-simpanan",
        permission_class: "savings_products",
      },
      {
        title: idNavigation.sidebar.items.rekeningSimpanan,
        url: "/simpanan/rekening-simpanan",
        permission_class: "savings_accounts",
      },
      {
        title: idNavigation.sidebar.items.tagihanSimpanan,
        url: "/simpanan/tagihan",
      },
    ],
  },
  {
    title: idNavigation.sidebar.items.pinjaman,
    icon: HandCoins,
    items: [
      {
        title: idNavigation.sidebar.items.produkPinjaman,
        url: "/pinjaman/produk-pinjaman",
        permission_class: "loan_products",
      },
      {
        title: idNavigation.sidebar.items.pengajuanPinjaman,
        url: "/pinjaman/pengajuan-pinjaman",
      },
      {
        title: idNavigation.sidebar.items.tagihanPinjaman,
        url: "/pinjaman/tagihan",
      },
    ],
  },
  {
    title: idNavigation.sidebar.items.geraiRetail,
    url: "/gerai-retail",
    icon: School,
  },
  {
    title: idNavigation.sidebar.items.laporanRetail,
    url: "/laporan-retail",
    icon: FileText,
  },
  {
    title: idNavigation.sidebar.items.akuntansi,
    icon: Banknote,
    items: [
      {
        title: idNavigation.sidebar.items.bukuBesar,
        url: "/akuntansi/buku-besar",
      },
      {
        title: idNavigation.sidebar.items.tutupBuku,
        url: "/akuntansi/tutup-buku",
      },
      {
        title: idNavigation.sidebar.items.transaksiUmum,
        url: "/akuntansi/transaksi-umum",
      },
      {
        title: idNavigation.sidebar.items.coa,
        url: "/akuntansi/coa",
        permission_class: "chart_of_accounts",
      },
    ],
  },
  {
    title: idNavigation.sidebar.items.laporanAkuntansi,
    url: "/laporan-akuntansi",
    icon: FileMinus,
  },
  {
    title: idNavigation.sidebar.items.koperasi,
    icon: Store,
    items: [
      {
        title: idNavigation.sidebar.items.anggota,
        url: "/koperasi/anggota",
        permission_class: "members",
      },
      {
        title: idNavigation.sidebar.items.pengurus,
        url: "/koperasi/pengurus",
        permission_class: "officers",
      },
      {
        title: idNavigation.sidebar.items.jabatan,
        url: "/koperasi/jabatan",
        permission_class: "positions",
      },
    ],
  },
  {
    title: idNavigation.sidebar.items.pengaturan,
    icon: Settings,
    items: [
      {
        title: idNavigation.sidebar.items.pengguna,
        url: "/settings/users",
        permission_class: "users",
      },
      {
        title: idNavigation.sidebar.items.peran,
        url: "/settings/roles",
        permission_class: "roles",
      },
      {
        title: idNavigation.sidebar.items.migrasi,
        url: "/settings/migration",
      },
    ],
  },
];
