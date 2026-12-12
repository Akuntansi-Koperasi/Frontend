import { createServerFn } from "@tanstack/react-start";
import { api } from "./api";
import { handleApiError } from "./errorService";

export type UserRecord = {
  id: number;
  userId: number;
  anggotaId: number;
  nama: string;
  name: string;
  username: string;
  email: string;
  avatar: string | null;
  profile_image: string | null;
  roleId: number;
  peran: string;
  role: {
    id: number;
    name: string;
  } | null;
};

type BackendUserRecord = {
  id: number;
  name: string;
  email: string;
  profile_photo: string | null;
  access_status: "active" | "inactive";
  user: {
    id: number;
    email: string;
    profile_photo: string | null;
  } | null;
  role: {
    id: number;
    name: string;
  } | null;
};

export type UserParams = {
  page?: number;
  per_page?: number;
  search?: string;
};

export type UserListResponse = {
  data: Array<UserRecord>;
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

type UserListApiResponse = {
  status: string;
  message: string;
  data: Array<BackendUserRecord>;
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

type UserMutationResponse = {
  status: string;
  message: string;
  data: BackendUserRecord;
};

export type UserFormErrors = Partial<Record<string, Array<string>>> | null;

function mapUserRecord(row: BackendUserRecord): UserRecord {
  const avatar = row.profile_photo ?? row.user?.profile_photo ?? null;
  return {
    id: row.id,
    userId: row.user?.id ?? row.id,
    anggotaId: row.id,
    nama: row.name,
    name: row.name,
    username: row.email,
    email: row.email,
    avatar,
    profile_image: avatar,
    roleId: row.role?.id ?? 0,
    peran: row.role?.name ?? "",
    role: row.role ?? null,
  };
}

export const getUserList = createServerFn({ method: "GET" })
  .validator((data?: { params?: UserParams }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.get<UserListApiResponse>("/users", {
        params: data?.params,
      });

      return {
        data: response.data.data.map(mapUserRecord),
        current_page: response.data.meta.current_page,
        last_page: response.data.meta.last_page,
        per_page: response.data.meta.per_page,
        total: response.data.meta.total,
      } satisfies UserListResponse;
    } catch (error) {
      handleApiError(error);
    }
  });

export const getUsers = getUserList;

export const createUser = createServerFn({ method: "POST" })
  .validator(
    (data: { payload: { anggota_id: number; role_id: number } }) => data,
  )
  .handler(async ({ data }) => {
    try {
      const response = await api.post<UserMutationResponse>("/users", {
        member_id: data.payload.anggota_id,
        role_id: data.payload.role_id,
      });
      return mapUserRecord(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const updateUser = createServerFn({ method: "POST" })
  .validator((data: { id: number; payload: { role_id: number } }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.put<UserMutationResponse>(
        `/users/${data.id}`,
        {
          role_id: data.payload.role_id,
        },
      );
      return mapUserRecord(response.data.data);
    } catch (error) {
      handleApiError(error);
    }
  });

export const deleteUser = createServerFn({ method: "POST" })
  .validator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    try {
      const response = await api.delete(`/users/${data.id}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  });
