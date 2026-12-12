import { createFileRoute } from "@tanstack/react-router";
import HeaderComp from "@/components/shared/header-comp";
import { getLocaleDictionary } from "@/locales";

export const Route = createFileRoute("/_auth/simpan-pinjam/laporan-transaksi")({
  component: RouteComponent,
});

function RouteComponent() {
  const { shared } = getLocaleDictionary();
  return (
    <>
      <HeaderComp
        title={shared.pages.laporanTransaksiSimpanPinjam.title}
        description={shared.pages.laporanTransaksiSimpanPinjam.description}
      />
    </>
  );
}
