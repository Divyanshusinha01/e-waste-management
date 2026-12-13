import { jsonError, jsonOk } from "@/lib/api";
import {
  createRecyclingRecord,
  listRecyclingRecords,
} from "@/lib/services/recycling";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const facilityId = searchParams.get("facilityId");
    const itemId = searchParams.get("itemId");
    return jsonOk(
      await listRecyclingRecords({
        facilityId: facilityId ? Number(facilityId) : undefined,
        itemId: itemId ? Number(itemId) : undefined,
      }),
    );
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    return jsonOk(await createRecyclingRecord(body), 201);
  } catch (error) {
    return jsonError(error);
  }
}
