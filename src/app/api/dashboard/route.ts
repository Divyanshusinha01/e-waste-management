import { jsonError, jsonOk } from "@/lib/api";
import { getDashboardStats } from "@/lib/services/dashboard";

export async function GET() {
  try {
    return jsonOk(await getDashboardStats());
  } catch (error) {
    return jsonError(error);
  }
}
