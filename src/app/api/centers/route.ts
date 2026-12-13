import { jsonError, jsonOk } from "@/lib/api";
import { createCenter, listCenters } from "@/lib/services/centers";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const centers = await listCenters(searchParams.get("search") ?? undefined);
    return jsonOk(centers);
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const center = await createCenter(body);
    return jsonOk(center, 201);
  } catch (error) {
    return jsonError(error);
  }
}
