import { jsonError, jsonOk } from "@/lib/api";
import { getReports } from "@/lib/services/dashboard";

export async function GET() {
  try {
    return jsonOk(await getReports());
  } catch (error) {
    return jsonError(error);
  }
}
