import { createError } from "h3";
import prisma from "~/lib/prisma";

export async function getSizeOrder(category:string){
    const sizeOrder:Record<string, string[]> = {}
    const res = await prisma.sizeOrder.findUnique({
        where:{catName:category},
    })
    if(res){
        
        sizeOrder[res.catName] = []
        const sizes:string[] = res.order.split(",")
        for(let i = 0; i <sizes.length; i++){
            sizeOrder[res.catName]=sizes; 
        }
    }
    return sizeOrder;
}