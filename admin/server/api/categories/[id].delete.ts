import { createError, defineEventHandler, getRouterParam, setResponseStatus } from "h3";
import prisma from "~/lib/prisma";
import { requireSession } from "~/server/utils/auth";

export default defineEventHandler(async (event) => {
  await requireSession(event, "admin");
  const rawId = getRouterParam(event, "id");
  if (!rawId || !/^[1-9]\d*$/.test(rawId)) {
    throw createError({ statusCode: 400, message: "Category ID must be a positive integer." });
  }
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id > 2147483647) {
    throw createError({ statusCode: 400, message: "Category ID must be a positive integer within the supported range." });
  }

  const result = await prisma.category.deleteMany({ where: { id } });
  if (result.count === 0) {
    throw createError({ statusCode: 404, message: "Category not found." });
  }
  setResponseStatus(event, 204);
  return null;
});
