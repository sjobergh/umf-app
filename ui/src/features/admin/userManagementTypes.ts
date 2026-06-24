import { Role } from "./api";

export interface CreateFormData {
  username: string;
  realname: string;
  role: Role;
}

export interface EditFormData {
  username: string;
  realname: string;
}

export const emptyCreateForm: CreateFormData = {
  username: "",
  realname: "",
  role: Role.USER,
};
