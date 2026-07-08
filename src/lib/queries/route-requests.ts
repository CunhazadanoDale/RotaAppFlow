import { supabase } from "@/lib/supabase";
import type { Profile, RequestStatus, RouteRequest, RouteRequestKind } from "@/types/database";

export type RouteRequestWithRequester = RouteRequest & {
  requester: Pick<Profile, "name"> | null;
};

export type RouteRequestInput = {
  kind: RouteRequestKind;
  route_id: string | null;
  title: string;
  origin: string;
  destination: string;
  description: string | null;
  departure_time: string;
  duration_min: number;
  is_fixed: boolean;
};


export async function createRouteRequest(
  input: RouteRequestInput,
  requestedBy: string
): Promise<void> {
  const { error } = await supabase
    .from("route_requests")
    .insert({ ...input, requested_by: requestedBy });
  if (error) throw error;
}


export async function listManagedRouteRequests(): Promise<RouteRequestWithRequester[]> {
  const { data, error } = await supabase
    .from("route_requests")
    .select("*, requester:profiles!route_requests_requested_by_fkey(name)")
    .order("created_at", { ascending: false })
    .returns<RouteRequestWithRequester[]>();
  if (error) throw error;
  return data ?? [];
}


export async function listMyRouteRequests(
  requestedBy: string
): Promise<RouteRequest[]> {
  const { data, error } = await supabase
    .from("route_requests")
    .select("*")
    .eq("requested_by", requestedBy)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}


export async function setRouteRequestStatus(
  id: string,
  status: Extract<RequestStatus, "approved" | "rejected">,
  rejectionReason?: string | null
): Promise<void> {
  const { error } = await supabase
    .from("route_requests")
    .update({
      status,
      rejection_reason: status === "rejected" ? rejectionReason?.trim() || null : null,
    })
    .eq("id", id);
  if (error) throw error;
}


export async function cancelRouteRequest(id: string): Promise<void> {
  const { error } = await supabase
    .from("route_requests")
    .update({ status: "cancelled" })
    .eq("id", id);
  if (error) throw error;
}
