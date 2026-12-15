import { createError } from "h3";
import prisma from "~/lib/prisma";

type InventoryAddition = {
  category: string;
  gender?: string;
  size?: string;
  quantity: number;
};

/** Shared by staff inventory entry and the restricted QR addition endpoint. */
export async function removeInventory(entry: InventoryAddition, user: { email?: string | null; name?: string | null }) {
  const invCode = String(entry.category) + String(entry.size ?? "") + String(entry.gender ?? "");
  var enoughInStock = true;
  var curStock = 0;
  try{
    const cur = await prisma.inventory.findUnique({
      where:{code:invCode}
    })
    if(!(cur && cur.quantity >= entry.quantity)){
      enoughInStock = false;
      curStock = cur?.quantity
      throw createError({ statusCode: 400, message: "Attempted to remove more inventory then currently in stock\nCurrent Inventory: " + cur?.quantity + 
        "\tAmount to remove: " + entry.quantity });
    }
      await prisma.inventory.update({
        where:{code:invCode},
        data:{
          quantity:{
            decrement:entry.quantity
          },
          removals:{
            increment:entry.quantity
          }
        }
      })
    try {
      await prisma.activityLog.create({
        data: {
          email: user.email ?? "",
          name: user.name ?? user.email ?? "Unknown User",
          category: entry.category,
          gender: entry.gender ?? "",
          size: entry.size ?? "",
          action: "Removal",
          amount: entry.quantity,
        },
      });
    } catch (logErr) {
      console.warn("ActivityLog create failed (inventory was still updated):", logErr);
    }

    return { success: true };
  } catch (error) {
    console.error("Error removing inventory:", error);
    if(enoughInStock){
      throw createError({ statusCode: 500, message: "An error occurred while saving the item. Please try again." });
    }
    else{
      throw createError({ statusCode: 400, message: "Attempted to remove more inventory then currently in stock\nCurrent Inventory: " + curStock + 
        "\tAmount to remove: " + entry.quantity });
    }
  }
}
