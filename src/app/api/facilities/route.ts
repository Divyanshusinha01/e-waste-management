import { jsonError, jsonOk } from "@/lib/api";
import { createFacility, listFacilities } from "@/lib/services/facilities";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    return jsonOk(await listFacilities(searchParams.get("search") ?? undefined));
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    return jsonOk(await createFacility(body), 201);
  } catch (error) {
    return jsonError(error);
  }
}
