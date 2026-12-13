import { jsonError, jsonOk } from "@/lib/api";
import { createCollector, listCollectors } from "@/lib/services/collectors";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const centerId = searchParams.get("centerId");
    const collectors = await listCollectors(
      centerId ? Number(centerId) : undefined,
      searchParams.get("search") ?? undefined,
    );
    return jsonOk(collectors);
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    return jsonOk(await createCollector(body), 201);
  } catch (error) {
    return jsonError(error);
  }
}
