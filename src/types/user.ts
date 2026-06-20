export type CurrentUser = {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  role: "admin" | "member";
};