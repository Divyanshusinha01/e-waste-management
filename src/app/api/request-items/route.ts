import { jsonError, jsonOk } from "@/lib/api";
import { addRequestItem, listRequestItems } from "@/lib/services/requests";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const requestId = searchParams.get("requestId");
    return jsonOk(
      await listRequestItems(requestId ? Number(requestId) : undefined),
    );
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    return jsonOk(await addRequestItem(body), 201);
  } catch (error) {
    return jsonError(error);
  }
}
