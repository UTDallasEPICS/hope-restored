import { createError, defineEventHandler, getRouterParam, readBody } from "h3";
import { requireSession } from "../../utils/auth";
import { removeInventory } from "~/server/utils/remove-inventory";
import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  const session = await requireSession(event, "scanner");
  const code = await getRouterParam(event, "code", { decode: true });
  const body = await readBody(event);
  if (!Number.isSafeInteger(body?.quantity) || body.quantity < 1) {
    throw createError({ statusCode: 400, message: "Enter a whole-number quantity of 1 or greater." });
  }
  const details = await prisma.inventory.findUnique({
    where:{code},
    select:{category:true,size:true,gender:true}
  })
  const item = {
    category: String(details?.category),
    size: String(details?.size),
    gender: String(details?.gender)
  }

  // Item attributes come from the QR catalog, never from the submitted body.
  return removeInventory({ ...item, quantity: body.quantity }, session.user);
});
