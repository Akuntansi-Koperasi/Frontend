import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import HeaderComp from "@/components/shared/header-comp";
import { getLocaleDictionary } from "@/locales";

export const Route = createFileRoute("/_auth/simpanan/tagihan")({
  component: RouteComponent,
});

function RouteComponent() {
  const { shared } = getLocaleDictionary();
  return (
    <>
      <HeaderComp
        title={shared.pages.tagihanSimpanan.title}
        description={shared.pages.tagihanSimpanan.description}
        icon={<Plus />}
        actionLabel={shared.pages.tagihanSimpanan.actionLabel}
      />
    </>
  );
}
