export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: "STAFF" | "ADMIN";
};

export type AdminAuthResult = {
  user: AdminUser;
  message: string;
};