-- CreateTable
CREATE TABLE "SizeOrder" (
    "catName" TEXT NOT NULL PRIMARY KEY,
    "order" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "SizeOrder_catName_key" ON "SizeOrder"("catName");
