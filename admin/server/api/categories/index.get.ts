import { defineEventHandler } from "h3";
import prisma from "~/lib/prisma";

export default defineEventHandler(async () => {

  interface CatInfo {
    sizes: Set<string>,
    genders: Set<string>
  } 
  const categoryRecords: Record<string, CatInfo> ={}
  const cats = await prisma.inventory.findMany({
    select:{category:true, size:true, gender:true}
  })
 for(const cn of cats){
  if(!categoryRecords[cn.category]){
    categoryRecords[cn.category]={
      sizes:new Set<string>(),
      genders:new Set<string>()
    }
  }
  categoryRecords[cn.category]?.genders.add(String(cn.gender))
  categoryRecords[cn.category]?.sizes.add(String(cn.size))
 }

 return  Object.entries(categoryRecords).map(([id,data]) => ({
  id,
  sizes: Array.from(data.sizes),
  genders: Array.from(data.genders)
 }))
});
