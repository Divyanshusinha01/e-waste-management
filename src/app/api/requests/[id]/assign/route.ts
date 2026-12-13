import { jsonError, jsonOk } from "@/lib/api";
import { assignRequest } from "@/lib/services/requests";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    return jsonOk(await assignRequest(Number(id), body));
  } catch (error) {
    return jsonError(error);
  }
}
