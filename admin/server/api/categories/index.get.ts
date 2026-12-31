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
let sizeRecord:Record<string, string[]> = {}
let sizeOrder:Record<string,number> = {};
function sizeSortKey(category: string, size: string): number {
  if (sizeOrder[size]) {
    const i = sizeOrder[size];
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  }
  return 0;
}

const response = Object.entries(categoryRecords).map(([id,data]) => ({
  id,
  sizes: Array.from(data.sizes),
  genders: Array.from(data.genders)
 }))
for(const row of response){
  sizeRecord = await getSizeOrder(row.id)
  sizeRecord[row.id]?.map((s:string,idx) =>sizeOrder[s] = idx)
  row.sizes.sort(
    (a, b) => sizeSortKey(row.id, a) - sizeSortKey(row.id, b)
  );
}

 return  response
});
