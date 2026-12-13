import { jsonError, jsonOk } from "@/lib/api";
import {
  createDisposalRecord,
  listDisposalRecords,
} from "@/lib/services/disposal";

export async function GET() {
  try {
    return jsonOk(await listDisposalRecords());
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    return jsonOk(await createDisposalRecord(body), 201);
  } catch (error) {
    return jsonError(error);
  }
}
