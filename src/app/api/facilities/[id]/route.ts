import { jsonError, jsonOk } from "@/lib/api";
import {
  deleteFacility,
  getFacility,
  updateFacility,
} from "@/lib/services/facilities";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    return jsonOk(await getFacility(Number(id)));
  } catch (error) {
    return jsonError(error);
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    return jsonOk(await updateFacility(Number(id), body));
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await deleteFacility(Number(id));
    return jsonOk({ success: true });
  } catch (error) {
    return jsonError(error);
  }
}
