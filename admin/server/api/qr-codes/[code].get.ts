import { defineEventHandler, getRouterParam } from "h3";
import { requireSession } from "../../utils/auth";
import prisma from "~/lib/prisma";


export default defineEventHandler(async (event) => {
  await requireSession(event, "scanner");
  const rawCode = await getRouterParam(event, "code");
  const item = await prisma.inventory.findUnique({
    where:{code:rawCode}
  })
  if(item){
    return {
      category:item.category,
      gender:item.gender,
      size: item.size
    };
  }
  return {
    category:null,
    gender:null,
    size:null
  };
});
