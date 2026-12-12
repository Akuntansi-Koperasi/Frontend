import { createFileRoute } from "@tanstack/react-router";
import { getLocaleDictionary } from "@/locales";

export const Route = createFileRoute("/_auth/settings/migration")({
  component: RouteComponent,
});

function RouteComponent() {
  const { shared } = getLocaleDictionary();
  return <div>{shared.pages.migration.greeting}</div>;
}
