import prisma from "~/lib/prisma";

export default defineEventHandler(async (event) =>{
    await requireSession(event, "admin");
    const rawId = getRouterParam(event, "id");
    const body = await readBody(event);
    const id = String(rawId)
    const sizes = body.sizes;
    const genders = body.genders;

    //get previous gender and sizes
    interface CatInfo {
        sizes: Record<string, boolean>,
        genders: Record<string, boolean>
    }
    const categoryRecords: Record<string, CatInfo> ={}
    const cats = await prisma.inventory.findMany({
        where:{category:id},
        select:{category:true, size:true, gender:true, quantity:true}
    })
    for(const cn of cats){
        const record = (categoryRecords[cn.category] ??= {
            sizes: {},
            genders: {},
        })
        if(record.genders[String(cn.gender)] == true){
            continue;
        }
        if(record.sizes[String(cn.size)] == true){
            continue;
        }
        if(cn.quantity > 0){
            record.genders[String(cn.gender)] = true
            record.sizes[String(cn.size)] = true
        }
        else{
            record.genders[String(cn.gender)] = false
            record.sizes[String(cn.size)] = false
        }    
    }
    //check for differences between update sizes and existing sizes
    const sizeOrder = await getSizeOrder(id);
    const sizeRecord = sizeOrder[id];
    const sizesToRemove = [];
    if(sizeRecord){
        //case 1: new size added
        for(const size of sizes){
             
            if(!sizeRecord.find((s) => size === s)){
                sizeRecord.push(size)
            }
        }
        for(var i = sizeRecord.length-1; i >= 0; i--){
            //case 2: size removed
            if(!sizes.find((s:string) => sizeRecord[i] === s)){
                const size = sizeRecord[i]
                if(sizes.includes(size)){
                    continue;
                }
                //check for inventory
                if(categoryRecords[id]?.sizes[String(size)]){
                    throw createError({statusCode: 400, message: "size still has inventory, Remove before deleting"})
                }
                else{
                    sizeRecord.splice(i,1)
                    sizesToRemove.push(size)
                }
            }
            //orders don't match
            sizeRecord.sort((a, b) => sizes.indexOf(a) - sizes.indexOf(b))
        }
    }
    //difference in genders
    const genKeys = Object.keys(categoryRecords[id]? categoryRecords[id].genders: {})
    const gendersToRemove = []
    //new gender being tracked
    for(const g of genders){
        if(!genKeys.includes(g)){
        }
    }
    for(var i = 0; i < genKeys.length; i++){
        const g = genKeys[i];
        if(genders.includes(g)){
            continue;
        }
        if(categoryRecords[id]?.genders[String(g)]){
            throw createError({statusCode: 400, message: "Gender still has inventory, Remove before deleting"})
        }
        else{
            gendersToRemove.push(g);
        }
    }
    //
    try{
        //remove genders
        for(const g of gendersToRemove){
            await prisma.inventory.deleteMany({
                where:{category:id,gender:g}
            })
        }
        //remove sizes
        for(const s of sizesToRemove){
            await prisma.inventory.deleteMany({
                where:{category:id,size:s}
            })
        }
        //add in new rows
        for(const g of genders){
            for(const s of sizes){
                await prisma.inventory.upsert({
                    where:{code:id+s+g},
                    update:{
                        
                    },
                    create:{
                        category:id,
                        code:String(id+s+g),
                        size:String(s),
                        gender:String(g),
                        additions:0,
                        quantity:0
                    }
                })
            }
        }
        //update size order
        const orderString = sizeRecord? sizeRecord.join(','):sizes.join(',')
        await prisma.sizeOrder.upsert({
            where:{catName:id},
            update:{
                order:orderString
            },
            create:{
                catName:id,
                order:String(orderString)
            }
        })
        
    }catch(err){
        console.error(err)
    }
    return null;
})