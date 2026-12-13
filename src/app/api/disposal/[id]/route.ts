import { jsonError, jsonOk } from "@/lib/api";
import {
  deleteDisposalRecord,
  getDisposalRecord,
} from "@/lib/services/disposal";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    return jsonOk(await getDisposalRecord(Number(id)));
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await deleteDisposalRecord(Number(id));
    return jsonOk({ success: true });
  } catch (error) {
    return jsonError(error);
  }
}
