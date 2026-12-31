import { string } from "better-auth";
import { createError, defineEventHandler, getRouterParam, setResponseStatus } from "h3";
import prisma from "~/lib/prisma";
import { requireSession } from "~/server/utils/auth";

export default defineEventHandler(async (event) => {
  await requireSession(event, "admin");
  const rawId = getRouterParam(event, "id");
  if (!rawId) {
    throw createError({ statusCode: 400, message: "Category ID must be a positive integer." });
  }
  const id = String(rawId);

  const inv = await prisma.inventory.aggregate({
    where:{category:id},
    _sum:{quantity:true}
  })
  if(inv._sum.quantity !== 0){
    throw createError({statusCode: 400, message: "Category still has inventory, Remove before deleting"})
  }
  const result = await prisma.inventory.deleteMany({ where: { category:id } });
  await prisma.sizeOrder.delete({
    where:{catName:id}
  })
  if (result.count === 0) {
    throw createError({ statusCode: 404, message: "Category not found." });
  }
  setResponseStatus(event, 204);
  return null;
});
