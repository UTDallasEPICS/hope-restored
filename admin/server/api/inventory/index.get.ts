import { defineEventHandler, getQuery } from 'h3';
import prisma from '../../../lib/prisma';
import { group } from 'node:console';
import { object, size } from 'better-auth';

const OTHER_ITEMS = 'Other Items';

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

 //console.log(catList);

  const inv = await prisma.inventory.findMany({
    where: {
      category: categoryFilter ?? undefined,
    },
    orderBy:[
      {gender:"asc"},
    ],
 })
  const gd: Record<string, Record<string, Record<string, {quantity:number,additions:number,removals:number}>>> = {}
  
  
  for (const cat of catList) {
    gd[cat.id] ??= {};
    for(const g of cat.genders){
      gd[cat.id][g] ??= {};
      for(const s of cat.sizes){
        gd[cat.id][g][s] = {
          quantity: 0,
          additions: 0,
          removals:0
        };
      }
    }
 }
  
for(const item of inv){

  gd[item.category][item.gender][item.size] = {
    additions:item.additions,
    quantity:item.quantity,
    removals:item.removals
  }
}

//get order of sizes from the orderTable

const sizeOrder:Record<string, Record<string, number>> = {}
//theoretical return from the table
sizeOrder['Shirts'] = {}
sizeOrder['Shirts']["XS"] = 0
sizeOrder['Shirts']["S"] = 1
sizeOrder['Shirts']["M"] = 2
sizeOrder['Shirts']["L"] = 3
sizeOrder['Shirts']["XL"] = 4
sizeOrder['Shirts']["2XL"] = 5
sizeOrder['Shirts']["3XL"] = 6
sizeOrder['Shirts']["4XL+"] = 7

const simpleCategories =['Blankets','Hygiene Packs','Snack Packs'];
const letterSizedCategories=['Shirts','Pants','Jackets','Underwear', 'Dresses'];
const numberSizedCategories=['Shoes'] //add pants

// Defining  the correct size order for clothing (XS→4XL+) and shoes (numeric),
// Tables for Inventory, Checkout, Category Details to show sizes correctly.
//get order of category sizes

function sizeSortKey(category: string, size: string): number {
  if (sizeOrder[category] && sizeOrder[category][size]) {
    const i = sizeOrder[category][size];
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  }
  return 0;
}

// const catList = Object.entries(categoryRecords).map(([id,data]) => ({
//   id,
//   sizes: Array.from(data.sizes),
//   genders: Array.from(data.genders)
//  }))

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
console.log("Grouped Data:",groupedData);

// Sorting each gender's size list before returning the data, using sizeSortKey().
// Ensuring clothing sizes go smallest → largest and shoe sizes go in numeric order

for (const cat of groupedData) {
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
console.log("OrderedData:",orderedData[0])
  return orderedData
});