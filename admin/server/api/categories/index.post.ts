import { createError, defineEventHandler, readBody, setResponseStatus } from "h3";
import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) => {
  const session = await requireSession(event, "admin");
  const body: unknown = await readBody(event);

  if (!body || typeof body !== "object" || !("catName" in body) ||
      !("sizes" in body) || !("genderIds" in body) ||
      typeof body.catName !== "string" || !Array.isArray(body.sizes)||
      !Array.isArray(body.genderIds)) {
    throw createError({ statusCode: 400, message: "Category name, size type, and gender IDs are required." });
  }

  const catName = body.catName.trim();
  const sizeType:unknown[] = body.sizes.length== 0? ['None']: body.sizes;
  const genderIds: unknown[] = body.genderIds;

  if (!catName || !sizeType || genderIds.length === 0 ||
      !genderIds.every((id): id is string => typeof id === "string") ||
      new Set(genderIds).size !== genderIds.length) {
    throw createError({
      statusCode: 400,
      message: "Provide a non-empty category name and size type, and distinct positive integer gender IDs.",
    });
  }

  try {
    //for each size & gender insert a 0 record into the inventory table
    for(const g of genderIds){
      for(const s of sizeType){
        const categoryI = await prisma.inventory.create({
          data:{
            category:catName,
            code:String(catName+s+g),
            size:String(s),
            gender:String(g),
            additions:0,
            quantity:0
          }
        })
      }
    }
    const sizeOrder = sizeType.join(',');
    await prisma.sizeOrder.create({
      data:{
        catName:catName,
        order:sizeOrder
      }
    })
    setResponseStatus(event, 201);
    return {
      // id: category.id,
      // catName: category.catName,
      // sizeType: category.sizeType,
      // genders: category.categoryGenders.map(({ gender }) => gender),
    };
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === "P2002") {
        throw createError({ statusCode: 409, message: "A category with this name already exists." });
      }
      if (error.code === "P2025") {
        throw createError({ statusCode: 400, message: "One or more gender IDs do not exist." });
      }
    }
    throw error;
  }
});
