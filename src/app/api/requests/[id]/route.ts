import { jsonError, jsonOk } from "@/lib/api";
import {
  deleteRequest,
  getRequest,
  updateRequestStatus,
} from "@/lib/services/requests";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    return jsonOk(await getRequest(Number(id)));
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    return jsonOk(await updateRequestStatus(Number(id), body));
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await deleteRequest(Number(id));
    return jsonOk({ success: true });
  } catch (error) {
    return jsonError(error);
  }
}
