import { defineEventHandler, getQuery } from 'h3';
import prisma from '../../../lib/prisma';
import { getSizeOrder } from '~/server/utils/getSizeOrder';

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const categoryFilter = query.category !== undefined && query.category !== '' ? String(query.category).trim() : undefined;


  interface CatInfo {
    sizes: Set<string>,
    genders: Set<string>
  } 
  const categoryRecords: Record<string, CatInfo> ={}
  const cats = await prisma.inventory.findMany({
    where:{category:categoryFilter ?? undefined},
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

 const catList = Object.entries(categoryRecords).map(([id,data]) => ({
  id,
  sizes: Array.from(data.sizes),
  genders: Array.from(data.genders)
 }))


  const inv = await prisma.inventory.findMany({
    where: {
      category: categoryFilter ?? undefined,
    },
    orderBy:[
      {gender:"asc"},
    ],
 })
  const gd: Record<string, Record<string, Record<string, {quantity:number,additions:number,removals:number}>>> = {}
  const cell = (category: string, gender: string, size: string): Counts => {
      gd[category] ??= {};
      gd[category][gender] ??= {};
      return (gd[category][gender][size] ??= { quantity: 0, additions: 0, removals: 0 });
  };
  
  for (const [category, data] of Object.entries(categoryRecords)) {
    for (const g of data.genders) {
        for (const s of data.sizes){
            cell(category, g, s);
        } 
    }
  }
  
for(const item of inv){
  const c =cell(item.category,String(item.gender),String(item.size))
    c.additions=item.additions,
    c.quantity=item.quantity,
    c.removals=item.removals
}

function sizeSortKey(category: string, size: string): number {
  if (sizeOrder[size]) {
    const i = sizeOrder[size];
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  }
  return 0;
}

type Counts = { quantity: number; additions: number; removals: number };
type SizeInfo = Counts & { size: string };
type GenderGroup = { name: string; info: SizeInfo[] };
type CategoryGroup = Counts & { category: string; genders: GenderGroup[] };

const groupedData:CategoryGroup[] = Object.entries(gd).map(
  ([category,genderMap]) =>{
    const groupedGenders:GenderGroup[] = Object.entries(genderMap).map(
      ([name,sizeMap]) =>({
        name,
        info: Object.entries(sizeMap).map(([size,counts]) =>({
          size,
          quantity:counts.quantity,
          additions:counts.additions,
          removals:counts.removals
        })),
    })
  );
  const totals = groupedGenders.flatMap((g)=>g.info).reduce<Counts>((acc,i) =>({
    quantity:acc.quantity + i.quantity,
    additions: acc.additions + i.additions,
    removals: acc.removals + i.removals
  }),
    {quantity:0,additions:0,removals:0}
  ) 
  return {category,...totals, genders:groupedGenders};
})


// Sorting each gender's size list before returning the data, using sizeSortKey().
// Ensuring clothing sizes go smallest → largest and shoe sizes go in numeric order
let sizeRecord:Record<string, string[]> = {}
let sizeOrder:Record<string,number> = {};
for (const cat of groupedData) {
  sizeRecord = await getSizeOrder(cat.category)
  sizeRecord[cat.category]?.map((s:string,idx) =>sizeOrder[s] = idx)
  for (const gender of cat.genders) {
    gender.info.sort(
      (a, b) => sizeSortKey(cat.category, a.size) - sizeSortKey(cat.category, b.size)
    );
  }
}

let orderedData:CategoryGroup[] = []

for(const cat of groupedData){
  orderedData.push(cat)
}
  return orderedData
});