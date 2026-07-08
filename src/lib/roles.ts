import type { UserRole } from "@/types/database";


export const roleHome: Record<UserRole, "/motorista" | "/coordenador" | "/admin"> = {
  driver: "/motorista",
  coordinator: "/coordenador",
  admin: "/admin",
};

export const roleLabel: Record<UserRole, string> = {
  driver: "Motorista",
  coordinator: "Coordenador",
  admin: "Administrador",
};
