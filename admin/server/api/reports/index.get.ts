import prisma from '~/lib/prisma';
import { getSizeOrder } from '~/server/utils/getSizeOrder';

type Counts = { quantity: number; additions: number; removals: number };
type SizeInfo = Counts & { size: string };
type GenderGroup = { name: string; info: SizeInfo[] };
type CategoryGroup = Counts & { category: string; genders: GenderGroup[] };


export default defineEventHandler(async (event) =>{
    const params = getQuery(event);;
    const {startDate, endDate} = params;
  try{
        
        const parseYmd = (s: string) => {
        const [y, m, d] = s.split("-").map(Number);
            return new Date(y, m - 1, d);
        };

        const startOf = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
        const endOf   = (d: Date) => { const x = new Date(d); x.setHours(23, 59, 59, 999); return x; };

        const todayStart = startOf(new Date());
        const todayEnd = endOf(new Date());

        let rangeStart: Date;
        let rangeEnd: Date;

        if (startDate && endDate) {
            rangeStart = startOf(parseYmd(String(startDate)));
            rangeEnd = endOf(parseYmd(String(endDate)));
        } else {
            rangeStart = todayStart;
            rangeEnd = todayEnd;
        }

        const endOfDay = rangeEnd <= todayEnd ? rangeEnd : todayEnd;

        const cats = await prisma.inventoryRecords.findMany({
            distinct:['code'],
            select:{category:true, size:true,gender:true}
        })
        interface CatInfo {
            sizes: Set<string>,
            genders: Set<string>
        } 
        const categoryRecords: Record<string, CatInfo> ={}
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
        const gd: Record<string, Record<string, Record<string, Counts>>> = {};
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

        // find the most recent day that has records, on or before the requested day
        const latest = await prisma.inventoryRecords.aggregate({
            _max: { date: true },
            where: { date: { lte: endOfDay } },
        });

        if (latest._max.date) {
            const dayStart = startOf(latest._max.date);
            const dayEnd = endOf(latest._max.date);
            const snapshot = await prisma.inventoryRecords.findMany({
                where: { date: { gte: dayStart, lte: dayEnd } },
            });
            for (const item of snapshot) {
                cell(item.category, String(item.gender), String(item.size ?? "")).quantity += item.quantity;
            }
        }

        const aggregations = await prisma.inventoryRecords.groupBy({
            by:['code','category','gender','size'],
            where:{date:{gte:rangeStart, lte:endOfDay}},
            _sum:{additions:true, removals:true},
        });
        for (const item of aggregations) {
            const c = cell(item.category, String(item.gender), String(item.size ?? ""));
            c.additions += item._sum.additions ?? 0;
            c.removals += item._sum.removals ?? 0;
        }
        function sizeSortKey(category: string, size: string): number {
        if (sizeOrder[size]) {
            const i = sizeOrder[size];
            return i === -1 ? Number.MAX_SAFE_INTEGER : i;
        }
        return 0;
}
    const groupedData: CategoryGroup[] = Object.entries(gd).map(([category, genderMap]) => {
    const genders: GenderGroup[] = Object.entries(genderMap).map(([name, sizeMap]) => ({
        name,
        info: Object.entries(sizeMap).map(([size, counts]) => ({
        size,
        quantity: counts.quantity,
        additions: counts.additions,
        removals: counts.removals,
        })),
    }));

    const totals = genders
        .flatMap((g) => g.info)
        .reduce<Counts>(
        (acc, i) => ({
            quantity: acc.quantity + i.quantity,
            additions: acc.additions + i.additions,
            removals: acc.removals + i.removals,
        }),
        { quantity: 0, additions: 0, removals: 0 }
        );

    return { category, ...totals, genders };
    });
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
    }catch(error){
        console.log("error finding report", error);
        throw createError({ statusCode: 500, statusMessage: "Failed to build report" });
    }


})