<template>
  <div class="p-4 md:p-8 bg-gray-100 min-h-screen">
    <div class="flex items-center justify-between mb-4">
      <h1 class="text-2xl font-semibold">QR Codes</h1>
      <!-- <NuxtLink to="/qr-code/new" class="bg-blue-600 text-white rounded px-3 py-1 text-sm">New item type</NuxtLink> -->
    </div>

    <div class="flex flex-wrap gap-4 mb-6">
      <label class="flex flex-col text-sm">
        Item type
        <select v-model="category" class="border rounded px-2 py-1 bg-white">
          <option value="">Select type</option>
          <option v-for="c in categoryRecords" :key="c" :value="c">{{ c.id }}</option>
        </select>
      </label>
      <label class="flex flex-col text-sm">
        Gender
        <select v-model="gender" class="border rounded px-2 py-1 bg-white">
          <option value="">Select gender</option>
          <option v-for="g in genders" :key="g" :value="g">{{ g }}</option>
        </select>
      </label>

            <div class="flex items-center self-end pb-1 text-sm">
        <button
          type="button"
          role="switch"
          :aria-checked="removeMode"
          class="flex items-center gap-2"
          @click="removeMode = !removeMode"
        >
          <span class="relative inline-block w-12 h-6 rounded-full transition-colors"
                :class="removeMode ? 'bg-red-600' : 'bg-blue-600'">
            <span class="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform"
                  :class="removeMode ? 'translate-x-6' : ''"></span>
          </span>
          <span class="font-medium">{{ removeMode ? 'Removal codes' : 'Addition codes' }}</span>
        </button>
      </div>
    </div>
    <!-- <p v-else-if="!ready" class="text-gray-600">
      Choose an item type{{ genders.length ? ' and gender' : '' }} to view QR codes.
    </p> -->
    <!-- <p v-else-if="!filtered.length" class="text-gray-600">No QR codes found.</p> -->

    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4">
      <figure v-for="item in CodeList" :key="item.code" class="bg-white rounded p-2 text-center shadow">
        <!-- <img :src="`/qr-code/${encodeURIComponent(item.code)}.png`" :alt="`QR code for ${item.category} ${item.gender} ${item.size}`" class="w-full" /> -->
         <QRCode
          :value="item"
         />
        <figcaption class="text-sm font-medium">{{ item.size || item.category }}</figcaption>
      </figure>
    </div>
  </div>
</template>

<script setup lang="ts">
import QRCode from '../../components/QRCode.vue';
import { useAuthenticatedFetch } from "~/composables/useAuthenticatedFetch";

type CategoryRecord = { id: string; sizes: string[]; genders: string[] };

const apiFetch = useAuthenticatedFetch();

const categoryRecords = ref<CategoryRecord[]>([]);
const genders = ref<string[]>([]);
const sizes = ref<string[]>([]);



async function loadCategories() {
  try {
    categoryRecords.value = await apiFetch<CategoryRecord[]>("/api/categories");
    console.log("Categories:", categoryRecords.value)
  } catch (err) {
    console.error("Error loading categories:", err);
    categoryRecords.value = [];
  }
}



async function loadGendersForCategory(catName: string) {
  const record = categoryRecords.value.find((c:CategoryRecord) => c.id === catName);
  if (!record) return [];
  return record.genders.map((g:string) => g);
}

async function loadSizesForCategory(catName: string){
  const record = categoryRecords.value.find((c:CategoryRecord) => c.id === catName);
  if(!record) return [];
  return record.sizes.map((s:string) => s);
}
onMounted(loadCategories);

const category = ref('')
const gender = ref('')
const removeMode = ref(false)

const CodeList = computed(() => {
  let codes = [];
  if(category.value !== '' && gender.value !== ''){
    for(const s of sizes.value){
      codes.push(category.value.id+ ' ' + s + ' ' + gender.value + (removeMode.value? "-r":''));
    }
  }
  return codes;
})

watch(category, async () => { 
  genders.value = await loadGendersForCategory(category.value.id)
  if(!genders.value.find((g:string) => gender.value ===g)){
    gender.value = ''
  }
  sizes.value = await loadSizesForCategory(category.value.id)
})



</script>
