// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { getPermissionAccess } from "./permissionService";

describe("permissionService", () => {
  afterEach(() => {
    document.cookie =
      "permissions=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
  });

  it("resolves English permission hierarchy (view < modify < admin)", () => {
    document.cookie = `permissions=${encodeURIComponent(
      JSON.stringify(["members.view", "roles.modify", "users.admin"]),
    )}; path=/`;

    expect(getPermissionAccess("members")).toEqual({
      canView: true,
      canManage: false,
      canDelete: false,
    });

    expect(getPermissionAccess("roles")).toEqual({
      canView: true,
      canManage: true,
      canDelete: false,
    });

    expect(getPermissionAccess("users")).toEqual({
      canView: true,
      canManage: true,
      canDelete: true,
    });

    expect(getPermissionAccess("positions")).toEqual({
      canView: false,
      canManage: false,
      canDelete: false,
    });
  });
});
