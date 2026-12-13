import { jsonError, jsonOk } from "@/lib/api";
import {
  deleteRecyclingRecord,
  getRecyclingRecord,
} from "@/lib/services/recycling";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    return jsonOk(await getRecyclingRecord(Number(id)));
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await deleteRecyclingRecord(Number(id));
    return jsonOk({ success: true });
  } catch (error) {
    return jsonError(error);
  }
}
