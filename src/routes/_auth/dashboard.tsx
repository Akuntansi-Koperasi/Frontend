import { createFileRoute } from "@tanstack/react-router";
import { SearchBar } from "@/components/nav-sidebar/search-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { getLocaleDictionary } from "@/locales";

export const Route = createFileRoute("/_auth/dashboard")({
  component: RouteComponent,
});

function RouteComponent() {
  const { shared } = getLocaleDictionary();
  return (
    <div className="m-10 gap-4 flex flex-col">
      <div className="flex gap-4">
        <Button>{shared.pages.dashboard.testButton}</Button>
        <Button variant={"destructive"}>
          {shared.pages.dashboard.testButton}
        </Button>
        <Button variant={"outline"}>{shared.pages.dashboard.testButton}</Button>
        <Button variant={"secondary"}>
          {shared.pages.dashboard.testButton}
        </Button>
        <Button variant={"ghost"}>{shared.pages.dashboard.testButton}</Button>
        <Button variant={"link"}>{shared.pages.dashboard.testButton}</Button>
        <Button variant={"green"}>{shared.pages.dashboard.testButton}</Button>
        <Button variant={"purple"}>{shared.pages.dashboard.testButton}</Button>
        <Button variant={"orange"}>{shared.pages.dashboard.testButton}</Button>
      </div>
      <div className="flex gap-4">
        <Checkbox></Checkbox>
        <Checkbox checked={true}></Checkbox>
        <RadioGroup defaultValue="1" className="flex">
          <RadioGroupItem value="1" id="r1" />
          <RadioGroupItem value="2" id="r2" />
        </RadioGroup>
      </div>
      <Switch />
      <div className="flex gap-4">
        <Badge>{shared.pages.dashboard.testBadge}</Badge>
        <Badge variant={"secondary"}>{shared.pages.dashboard.testBadge}</Badge>
        <Badge variant={"destructive"}>
          {shared.pages.dashboard.testBadge}
        </Badge>
        <Badge variant={"outline"}>{shared.pages.dashboard.testBadge}</Badge>
        <Badge variant={"ghost"}>{shared.pages.dashboard.testBadge}</Badge>
        <Badge variant={"link"}>{shared.pages.dashboard.testBadge}</Badge>
        <Badge variant={"green"}>{shared.pages.dashboard.testBadge}</Badge>
        <Badge variant={"blue"}>{shared.pages.dashboard.testBadge}</Badge>
        <Badge variant={"orange"}>{shared.pages.dashboard.testBadge}</Badge>
        <Badge variant={"purple"}>{shared.pages.dashboard.testBadge}</Badge>
      </div>
      <div className="max-w-sm">
        <SearchBar />
      </div>
    </div>
  );
}
