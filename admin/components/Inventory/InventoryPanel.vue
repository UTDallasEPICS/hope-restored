    <!-- Left half: Inventory display for selected category -->
<template>
    <div
        class="bg-white border border-gray-200 rounded-lg shadow-sm p-4 md:p-5 min-h-0 h-full flex flex-col overflow-y-auto overflow-x-hidden"
    >
        <h2
        v-if="selectedCategory"
        class="text-[1.15rem] font-semibold text-indigo-600 mb-4 mt-0"
        >
        {{ selectedCategory }} – Current Inventory
        </h2>
        <h2 v-else class="text-[1.15rem] font-normal text-gray-500 mb-4 mt-0">
        Select a category above to view inventory
        </h2>
        <div v-if="selectedCategory">
            <div class="flex flex-col gap-3">
                <div
                    class="flex gap-2 text-base pb-3 mb-1 border-b border-gray-200"
                >
                    <span class="font-semibold text-gray-800 min-w-[140px]">
                        Total quantity:
                    </span>
                    <span class="text-gray-900">
                        {{
                            categoryDetails.catDetails[0]
                            ? categoryDetails.catDetails[0].quantity
                            : 0
                        }}
                    </span>
                </div>
                <div
                    v-for="row in genders"
                    :key="row.name"
                    class="border border-gray-200 rounded-lg p-3"
                >
                <h3 class="text-[1rem] font-semibold text-indigo-600 mb-2">
                    {{ row.name }}
                </h3>
                
                <table
                    class="w-full text-[0.9rem] border border-gray-200 rounded-md overflow-hidden"
                    :aria-label="`${row.name} quantities by size`"
                >
                    <thead class="bg-gray-50">
                    <tr>
                        <th class="px-3 py-2 text-left border-b border-gray-200">Size</th>
                        <th class="px-3 py-2 text-right border-b border-gray-200">Quantity</th>
                    </tr>
                    </thead>
                    <tbody>
                    <tr
                        v-for="(inf) in row.info"
                        :key="inf.size"
                        class="odd:bg-white even:bg-gray-50"
                    >
                        <td class="px-3 py-2 border-b border-gray-100">
                        {{ inf.size }}
                        </td>
                        <td class="px-3 py-2 border-b border-gray-100 text-right">
                            {{ inf.quantity ? inf.quantity : 0 }}
                        </td>
                    </tr>
                    </tbody>
                </table>
                </div>
            </div>
        </div>
        
    </div> 
</template>

<script setup lang="ts">
import { computed } from "vue";

type CategoryDetail = {
  category: string;
  quantity: number;
  genders: { name: string; info: { size: string; quantity: number }[] }[];
};

const props = defineProps<{
  selectedCategory: string;
  categoryDetails: { catDetails: CategoryDetail[] };
  visibleGenders: string[];
  visibleSizes: string[];
}>();
const genders = computed(() => props.categoryDetails?.catDetails?.[0]?.genders ?? []);
watch(genders, ()=>{-
    console.log(genders.value)
})
</script>