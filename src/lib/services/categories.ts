import { prisma } from "@/lib/prisma";
import { categorySchema } from "@/lib/validations";
import { handlePrismaError } from "@/lib/services/prisma-errors";
import { z } from "zod";

export async function listCategories(search?: string) {
  return prisma.wasteCategory.findMany({
    where: search
      ? {
          OR: [
            { categoryName: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        }
      : undefined,
    include: { _count: { select: { items: true } } },
    orderBy: { categoryName: "asc" },
  });
}

export async function getCategory(id: number) {
  const category = await prisma.wasteCategory.findUnique({
    where: { categoryId: id },
    include: { items: { take: 20, include: { request: true } } },
  });
  if (!category) handlePrismaError({ code: "P2025" }, "Waste category not found");
  return category;
}

export async function createCategory(input: z.infer<typeof categorySchema>) {
  const data = categorySchema.parse(input);
  try {
    return await prisma.wasteCategory.create({ data });
  } catch (error) {
    handlePrismaError(error, "Waste category not found", "Category name already exists");
  }
}

export async function updateCategory(id: number, input: z.infer<typeof categorySchema>) {
  const data = categorySchema.parse(input);
  try {
    return await prisma.wasteCategory.update({ where: { categoryId: id }, data });
  } catch (error) {
    handlePrismaError(error, "Waste category not found", "Category name already exists");
  }
}

export async function deleteCategory(id: number) {
  try {
    await prisma.wasteCategory.delete({ where: { categoryId: id } });
  } catch (error) {
    handlePrismaError(
      error,
      "Waste category not found",
      "Category name already exists",
      "Cannot delete category used by request items",
    );
  }
}
