

export default defineEventHandler(async (event) =>{
    await requireSession(event, "staff")
    const cat = getRouterParam(event, "cat");
    if(cat){
         const sizes = await getSizeOrder(String(cat))
        return sizes[cat]
    }
    else{
        throw createError({statusCode:400, message:"Category order not found"})
    }
   

})