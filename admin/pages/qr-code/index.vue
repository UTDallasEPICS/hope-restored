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
          <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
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
      
    

    <p v-if="pending">Loading QR codes...</p>
    <p v-else-if="error" class="text-red-600">Could not load QR codes.</p>
    <!-- <p v-else-if="!ready" class="text-gray-600">
      Choose an item type{{ genders.length ? ' and gender' : '' }} to view QR codes.
    </p> -->
    <!-- <p v-else-if="!filtered.length" class="text-gray-600">No QR codes found.</p> -->

    <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4">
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

type QRItem = { code: string; category: string; gender: string | null; size: string | null }

const { data, pending, error } = await useFetch<QRItem[]>('/api/qr-codes')

const categories=ref(["Shirts", "Pants", "Jackets", "Dresses"]);
const apparelSizes=ref(["XS", "S", "M", "L", "XL", "2XL","3XL", "4XL+"]);
const genders= computed(() =>{
  if(category.value != 'Dresses'){
    return ["Male", "Female", "Child"];
  } 
  else{
    return ["Female"];
  }
  
});


const category = ref('')
const gender = ref('')
const removeMode = ref(false)

const CodeList = computed(() => {
  let codes = [];
  if (category.value != '' && gender.value != '') {
    for (const s of apparelSizes.value) {
      codes.push(category.value + ' ' + s + ' '+gender.value + (removeMode.value ? '-r' : ''))
    }
  }
  return codes;
})

// const items = computed(() => data.value ?? [])
// const categories = computed(() => [...new Set(items.value.map((i) => i.category))].sort())
// const genders = computed(() =>
//   [...new Set(items.value.filter((i) => !category.value || i.category === category.value).map((i) => i.gender).filter(Boolean))] as string[]
// )
watch(category, () => { gender.value = '' })

// Types without genders only need a type selected
// const ready = computed(() => !!category.value && (!genders.value.length || !!gender.value))

// API returns items already sorted so the grid reads smallest to largest
// const filtered = computed(() =>
//   items.value.filter((i) => i.category === category.value && (!genders.value.length || i.gender === gender.value))
// )



</script>
