import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import HeaderComp from "@/components/shared/header-comp";
import { getLocaleDictionary } from "@/locales";

export const Route = createFileRoute("/_auth/akuntansi/tutup-buku")({
  component: RouteComponent,
});

function RouteComponent() {
  const { shared } = getLocaleDictionary();
  return (
    <>
      <HeaderComp
        title={shared.pages.tutupBuku.title}
        description={shared.pages.tutupBuku.description}
        icon={<Plus />}
        actionLabel={shared.pages.tutupBuku.actionLabel}
      />
    </>
  );
}
