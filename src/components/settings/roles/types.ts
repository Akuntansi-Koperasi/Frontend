export type RoleRecord = {
  id: number;
  name: string;
};

export type PermissionLevel = "no_access" | "view" | "modify" | "admin";

export type PermissionMenuItem = {
  key: string;
  label: string;
};
