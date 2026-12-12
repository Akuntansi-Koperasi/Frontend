"use client";

import * as React from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { LogOut, User } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { navItems } from "./nav-data";
import { SearchBar } from "./search-bar";
import { getPermissionAccess } from "@/services/permissionService";
import { useUserProfile } from "@/hooks/use-user-profile";
import { logout as logoutFn } from "@/services/authService";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { idNavigation } from "@/locales";

export function AppSidebar({
  pathname,
  ...props
}: React.ComponentProps<typeof Sidebar> & { pathname: string }) {
  const { data: user, isLoading } = useUserProfile();
  const logoutServerFn = useServerFn(logoutFn);
  const queryClient = useQueryClient();
  const router = useRouter();
  const [openSections, setOpenSections] = React.useState<
    Record<string, boolean>
  >({});

  const getInitials = (name: string) => {
    return (name || "User")
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const filteredNavItems = React.useMemo(() => {
    return navItems
      .map((item) => {
        if (item.items) {
          const filteredSubItems = item.items.filter((subItem: any) => {
            if (subItem.permission_class) {
              const { canView, canManage, canDelete } = getPermissionAccess(
                subItem.permission_class,
              );
              return canView || canManage || canDelete;
            }
            return true;
          });
          return { ...item, items: filteredSubItems };
        }

        // Handle parent items with permission_class
        if ((item as any).permission_class) {
          const { canView, canManage, canDelete } = getPermissionAccess(
            (item as any).permission_class,
          );
          if (!canView && !canManage && !canDelete) return null;
        }

        return item;
      })
      .filter((item): item is NonNullable<typeof item> => {
        if (!item) return false;
        if (item.items) {
          return item.items.length > 0;
        }
        return true;
      });
  }, []);

  React.useEffect(() => {
    filteredNavItems.forEach((item) => {
      if (!item.items?.length) {
        return;
      }

      const hasActiveChild = item.items.some(
        (subItem) =>
          pathname === subItem.url || pathname.startsWith(`${subItem.url}/`),
      );

      if (hasActiveChild) {
        setOpenSections((current) =>
          current[item.title] ? current : { ...current, [item.title]: true },
        );
      }
    });
  }, [pathname, filteredNavItems]);

  const toggleSection = (key: string) => {
    setOpenSections((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const logout = async () => {
    try {
      await logoutServerFn();
      toast.success(idNavigation.userNav.logoutSuccess);
    } catch (err: any) {
      const msg = err?.message || idNavigation.userNav.logoutError;
      toast.error(msg);
    }
    queryClient.removeQueries({
      queryKey: ["profile"],
    });
    router.navigate({ to: "/login", replace: true });
  };

  return (
    <Sidebar collapsible="icon" {...props} className="pt-4">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground data-[slot=sidebar-menu-button]:p-1!"
            >
              <div className="flex aspect-square size-10 items-center justify-center rounded-lg text-sidebar-primary-foreground">
                <img
                  src="/logo.png"
                  alt="Logo"
                  className="size-10 object-contain"
                />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-bold text-base">
                  {idNavigation.sidebar.headerLine1}
                </span>
                <span className="truncate font-bold text-base">
                  {idNavigation.sidebar.headerLine2}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SearchBar className="sm:hidden block" />
              </SidebarMenuItem>
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <SidebarMenuItem key={i}>
                      <div className="h-12 w-full rounded-lg bg-slate-100 animate-pulse" />
                    </SidebarMenuItem>
                  ))
                : filteredNavItems.map((item) => {
                    const isActive =
                      pathname === item.url ||
                      pathname.startsWith(`${item.url}/`);
                    const isSectionOpen = openSections[item.title] ?? false;

                    if (item.items?.length) {
                      return (
                        <SidebarMenuItem key={item.title}>
                          <div className="flex items-center gap-1">
                            <SidebarMenuButton
                              tooltip={item.title}
                              className="h-12 flex-1 font-medium cursor-pointer hover:bg-slate-100 data-[active=true]:bg-slate-900 data-[active=true]:text-white data-[active=true]:hover:bg-slate-800 data-[active=true]:hover:text-white"
                              onClick={() => toggleSection(item.title)}
                            >
                              <item.icon />
                              <span>{item.title}</span>
                            </SidebarMenuButton>
                          </div>

                          {isSectionOpen ? (
                            <SidebarMenuSub>
                              {item.items.map((subItem) => {
                                const isSubActive =
                                  pathname === subItem.url ||
                                  pathname.startsWith(`${subItem.url}/`);

                                return (
                                  <SidebarMenuSubItem key={subItem.title}>
                                    <SidebarMenuSubButton
                                      asChild
                                      isActive={isSubActive}
                                      className="h-10 rounded-md px-2 text-sm hover:bg-slate-100 data-[active=true]:bg-slate-900 data-[active=true]:text-white data-[active=true]:hover:bg-slate-800 data-[active=true]:hover:text-white"
                                    >
                                      <Link to={subItem.url}>
                                        <span>{subItem.title}</span>
                                      </Link>
                                    </SidebarMenuSubButton>
                                  </SidebarMenuSubItem>
                                );
                              })}
                            </SidebarMenuSub>
                          ) : null}
                        </SidebarMenuItem>
                      );
                    }
                    return (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                          asChild
                          tooltip={item.title}
                          isActive={isActive}
                          className="h-12 font-medium hover:bg-slate-100 data-[active=true]:bg-slate-900 data-[active=true]:text-white data-[active=true]:hover:bg-slate-800 data-[active=true]:hover:text-white"
                        >
                          <Link to={item.url}>
                            <item.icon />
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              size="lg"
              className="group-data-[collapsible=icon]:p-1! hover:bg-slate-100"
            >
              <Link to="/profile">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border">
                  <Avatar className="h-full w-full">
                    <AvatarImage
                      src={user?.photo_profile || undefined}
                      alt={user?.nama || "User"}
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-slate-200 text-slate-700 font-bold">
                      {user?.nama ? (
                        getInitials(user.nama)
                      ) : (
                        <User className="w-5 h-5" />
                      )}
                    </AvatarFallback>
                  </Avatar>
                </div>

                <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                  {user?.nama ? (
                    <span className="truncate font-semibold">{user.nama}</span>
                  ) : (
                    <div className="h-4 w-24 rounded bg-slate-200 animate-pulse" />
                  )}
                  {user?.email ? (
                    <span className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </span>
                  ) : (
                    <div className="h-3 w-32 rounded bg-slate-200 animate-pulse mt-1" />
                  )}
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="bg-[#E11D48] hover:bg-[#BE123C] text-white hover:text-white group-data-[collapsible=icon]:p-2.5! cursor-pointer"
              onClick={async () => {
                await logout();
              }}
            >
              <LogOut />
              <span className="group-data-[collapsible=icon]:hidden">
                {idNavigation.sidebar.logoutLabel}
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
