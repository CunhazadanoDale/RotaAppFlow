import { supabase } from "@/lib/supabase";
import type { Driver, Profile, UserRole } from "@/types/database";

export type NewAccount = {
  name: string;
  email: string;
  password?: string;
  role: Extract<UserRole, "driver" | "coordinator">;
};


export async function createAccount(
  input: NewAccount
): Promise<{ password: string }> {
  const { data, error } = await supabase.functions.invoke("create-account", {
    body: input,
  });
  if (error) {
    const message =
      (data as { error?: string } | null)?.error ?? error.message ?? "Erro ao criar conta";
    throw new Error(message);
  }
  return { password: (data as { password: string }).password };
}

export type DriverWithProfile = Driver & {
  profile: Pick<Profile, "name" | "email"> | null;
};


export type DriverAccount = {
  profileId: string;
  name: string;
  email: string;
  driver: Pick<
    Driver,
    | "id"
    | "phone"
    | "vehicle_model"
    | "vehicle_plate"
    | "vehicle_color"
    | "seat_count"
    | "is_approved"
  > | null;
};


export async function listDriverAccounts(): Promise<DriverAccount[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, name, email, created_at, drivers(id, phone, vehicle_model, vehicle_plate, vehicle_color, seat_count, is_approved)"
    )
    .eq("role", "driver")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((p: any) => {
    const d = Array.isArray(p.drivers) ? p.drivers[0] ?? null : p.drivers ?? null;
    return { profileId: p.id, name: p.name, email: p.email, driver: d };
  });
}

export type DriverInput = {
  phone: string | null;
  vehicle_model: string | null;
  vehicle_plate: string | null;
  vehicle_color: string | null;
  seat_count: number;
};


export async function getMyDriver(profileId: string): Promise<Driver | null> {
  const { data, error } = await supabase
    .from("drivers")
    .select("*")
    .eq("profile_id", profileId)
    .maybeSingle();
  if (error) throw error;
  return data;
}


export async function listAllDrivers(): Promise<DriverWithProfile[]> {
  const { data, error } = await supabase
    .from("drivers")
    .select("*, profile:profiles(name, email)")
    .order("created_at", { ascending: false })
    .returns<DriverWithProfile[]>();
  if (error) throw error;
  return data ?? [];
}


export async function setDriverApproval(
  id: string,
  approved: boolean
): Promise<void> {
  const { error } = await supabase
    .from("drivers")
    .update({ is_approved: approved })
    .eq("id", id);
  if (error) throw error;
}


export async function saveDriver(
  profileId: string,
  input: DriverInput,
  existingId?: string
): Promise<Driver> {
  if (existingId) {
    const { data, error } = await supabase
      .from("drivers")
      .update(input)
      .eq("id", existingId)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  const { data, error } = await supabase
    .from("drivers")
    .insert({ ...input, profile_id: profileId })
    .select()
    .single();
  if (error) throw error;
  return data;
}
