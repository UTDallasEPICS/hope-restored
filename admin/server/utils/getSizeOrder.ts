import { createError } from "h3";
import prisma from "~/lib/prisma";

export async function getSizeOrder(category:string){
    const order = prisma.sizeOrder.findUnique({
        where:{category},
    })
}