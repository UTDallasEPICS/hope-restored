<template>
    <div
        class="bg-white border border-gray-200 rounded-lg shadow-sm p-4 md:p-5 min-h-0 h-full overflow-y-auto overflow-x-hidden flex flex-col box-border" ref = "divHeight"
    >
        <h2 v-if="!selectedCategory" class="text-[1.15rem] font-semibold text-indigo-600 mb-4 mt-0">
           {{ emptyPrompt ?? `Select a category to ${inForm ? "add " : "remove "} items` }}
        </h2>
        <form v-if="selectedCategory" class="flex flex-col gap-5" @submit.prevent="resetScroll">
            <div v-if="items.length">
                <div>   
                    <section v-for="(gender,genIdx) in visibleGenders" :key="gender" class="border border-gray-200 mb-4 rounded-lg p-4">
                        <h3 class="text-[1rem] font-semibold text-indigo-600 mb-2">{{ gender }}</h3>
                        <div v-if=" sizes[0] == 'None'">  
                            <label class="block mb-1 text-[0.95rem] font-medium text-gray-800">
                                Quantity
                            </label>
                            <input
                                type="number"
                                min="0"
                                placeholder="0"
                                v-model="items[genIdx][0].quantity"
                                class="w-full rounded-md border border-gray-300 px-3 py-2 text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                        </div>
                        <div v-else class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                            <label
                                v-for="(size,idx) in sizes"
                                :key="`${gender}-${size}`"
                                class="flex items-center gap-2 rounded-md border border-gray-200 px-2 py-1.5"
                            >
                                <span class="min-w-[2.5rem] text-sm font-medium text-gray-800"> {{ size }} </span>
                                <input
                                    v-model="items[genIdx][idx].quantity"
                                    type="number"
                                    min="0"
                                    placeholder="qty"
                                   class=" w-10 sm:w-20 rounded-md border border-gray-300 px-2 py-1.5 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </label>
                        </div>
                    </section>
                </div>
            </div> 
           <div class="pt-2 flex justify-stretch sm:justify-end">
              <button
                type="submit"
                class="w-full sm:w-auto inline-flex items-center justify-center rounded-md px-5 py-2.5 text-white text-base font-semibold shadow-sm focus:outline-none focus:ring-2 min-h-[2.75rem]"
                :class="{'bg-green-600 hover:bg-green-700 focus:ring-green-500': inForm, 'bg-red-600 hover:bg-red-700 focus:ring-red-500':!inForm}"
              >
                {{inForm?"Confirm Addition":"Checkout"}}
              </button>
            </div>
        </form>
    </div>
</template>

<script setup lang="ts">
const divHeight = ref(null);
function resetScroll(){
    divHeight.value.scrollTo({top: 0, behavior: 'smooth'});
    props.submitForm();

}
const props = defineProps<{
        inForm:boolean,
        selectedCategory:string,
        sizes:string[],
        visibleGenders:string[],
        items:{name: string, gender:string, hasSize: boolean, size:string, quantity:number}[][]
        submitForm:()=>void,
        emptyPrompt?: string,
    }>();
    

</script>