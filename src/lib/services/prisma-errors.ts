import { AppError } from "@/lib/api";

export function handlePrismaError(
  error: unknown,
  notFoundMessage = "Record not found",
  uniqueMessage = "Record already exists",
  fkMessage = "Related record conflict",
): never {
  if (
    typeof error === "object" &&
    error &&
    "code" in error
  ) {
    const code = (error as { code: string }).code;
    if (code === "P2025") throw new AppError(notFoundMessage, 404);
    if (code === "P2002") throw new AppError(uniqueMessage, 409);
    if (code === "P2003") throw new AppError(fkMessage, 409);
  }
  throw error;
}
