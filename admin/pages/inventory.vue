<!-- pages/inventory.vue -->
<template>
  <div
    class="flex flex-col min-h-screen lg:min-h-0 lg:h-[calc(100vh-130px)] lg:max-h-[calc(100vh-130px)] lg:overflow-hidden"
  >
    <div
      class="flex flex-col flex-1 min-h-0 overflow-hidden bg-gray-100 p-4 md:p-6 lg:p-8 gap-4 font-sans"
    >
      <!-- Top 1/3: Category selection -->
      <CategorySelector
        :categories="categories"
        :selected-category="selectedCategory"
        title="Select a Category to Add"
        aria-label="Inventory categories"
        mobile-placeholder="Select category"
        @select="selectCategory"
      />

      <!-- Bottom 2/3: Left = DB display, Right = Add form -->
      <section
        class="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 flex-1 min-h-0 items-stretch"
        :class="!selectedCategory ? 'grid-rows-2 lg:grid-rows-none' : ''"
      >
        <!-- Left half: Inventory display for selected category -->
        <InventoryPanel
          :selected-category="selectedCategory"
          :category-details="categoryDetails"
          :visible-genders="visibleGenders"
          :visible-sizes="visibleSizes"
        />

        <!-- Right half: Add form (match left panel height) -->
        <InOutForm
          class="h-full min-h-0"
          :inForm="true"
          :selectedCategory="selectedCategory"
          :sizes="visibleSizes"
          :visibleGenders="visibleGenders"
          :items="items"
          :submitForm="confirmAddition"
          empty-prompt="Select a category above to add items"
        />
      </section>

      <!-- Addition success popup -->
      <div
        v-if="showAdditionSuccessPopup"
        class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
        role="alertdialog"
        aria-labelledby="success-title"
        aria-describedby="success-message"
      >
        <div class="bg-white rounded-lg p-5 w-full max-w-md shadow-xl">
          <h2 id="success-title" class="text-lg font-semibold text-green-600">
            Success
          </h2>
          <p id="success-message" class="text-sm text-gray-700">
            Your addition has been added to the inventory.
          </p>
          <div class="mt-4 flex justify-end gap-2">
            <button
              type="button"
              class="px-4 py-2 rounded-md bg-green-600 text-white font-semibold hover:bg-green-700"
              @click="showAdditionSuccessPopup = false"
            >
              Ok
            </button>
          </div>
        </div>
      </div>
      

      <!-- Add failed error popup -->
      <div
        v-if="addErrorMessage"
        class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
        role="alertdialog"
        aria-labelledby="add-error-title"
      >
        <div class="bg-white rounded-lg p-5 w-full max-w-md shadow-xl">
          <h2 id="add-error-title" class="text-lg font-semibold text-red-600">
            Could not add item
          </h2>
          <p class="text-sm text-gray-700">{{ addErrorMessage }}</p>
          <div class="mt-4 flex justify-end gap-2">
            <button
              type="button"
              class="px-4 py-2 rounded-md bg-green-600 text-white font-semibold hover:bg-green-700"
              @click="addErrorMessage = ''"
            >
              Ok
            </button>
          </div>
        </div>
      </div>

      <!-- Addition confirmation popup -->
      <div
        v-if="showAdditionConfirmPopup"
        class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
        role="alertdialog"
        aria-labelledby="confirm-addition-title"
        aria-describedby="confirm-addition-message"
      >
        <div class="bg-white rounded-lg p-5 w-full max-w-md shadow-xl">
          <h2
            id="confirm-addition-title"
            class="text-lg font-semibold text-gray-900"
          >
            Confirm Addition
          </h2>
          <p id="confirm-addition-message" class="text-sm text-gray-700">
            Please confirm the following addition details are correct.
          </p>
          <ul class="mt-2 pl-5 list-disc text-sm text-gray-700">
            <li
              v-for="(item, idx) in additionPreviewItems"
              :key="`${item.category}-${item.gender}-${item.size}-${idx}`"
            >
              <strong>{{ item.category }}</strong>
              <span v-if="item.gender"> - {{item.gender }}</span>
              <span v-if="item.size"> - {{ item.size }}</span>
              : {{ item.quantity }}
            </li>
          </ul>
          <div class="mt-4 flex justify-end gap-2">
            <button
              type="button"
              class="px-4 py-2 rounded-md bg-gray-300 text-gray-800 font-semibold hover:bg-gray-400"
              @click="showAdditionConfirmPopup = false"
            >
              Go Back
            </button>
            <button
              type="button"
              class="px-4 py-2 rounded-md bg-green-600 text-white font-semibold hover:bg-green-700"
              @click="confirmPendingAdditions"
            >
              Confirm Addition
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthenticatedFetch } from "~/composables/useAuthenticatedFetch";
const apiFetch = useAuthenticatedFetch();
import { ref, computed, onMounted, watch } from "vue";
import InOutForm from "../components/Inventory/InOutForm.vue";
import InventoryPanel from "../components/Inventory/InventoryPanel.vue";
import { formatApiError } from "../utils/format-api-error";
import {
  getDefaultSizesForCategory,
  normalizeGenderSizes,
} from "../composables/inventorySizes";

type CategoryRecord = { id: string; sizes: string[]; genders: string[] };
const categoryRecords = ref<CategoryRecord[]>([]);
const categories = computed(() => categoryRecords.value.map((c:CategoryRecord) => c.id));
const visibleGenders = ref<string[]>([]);
const visibleSizes = ref<string[]>([]);
async function loadCategories() {
  try {
    categoryRecords.value = await apiFetch<CategoryRecord[]>("/api/categories");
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
const items= ref<{name: string, gender:string, hasSize: boolean, size:string, quantity:number}[][]>([]);



type CategoryDetail = {
  category: string;
  quantity: number;
  genders: { name: string; info: { size: string; quantity: number }[] }[];
};

const selectedCategory = ref("");
const categoryDetails = ref<{
  catDetails: CategoryDetail[];
}>({
  catDetails: [],
});
const showEmptyInputError = ref(false);
const showAdditionSuccessPopup = ref(false);
const addErrorMessage = ref("");
const showAdditionConfirmPopup = ref(false);
const inventory = ref<any[]>([]);
type AdditionPayload = {
    name: string;
    gender: string;
    hasSize: boolean;
    size: string;
    quantity: number;
};
const pendingAdditionPayloads = ref<AdditionPayload[]>([]);
const additionPreviewItems = ref<
  { category: string; gender: string; size: string; quantity: number }[]
>([]);


async function selectCategory(catName:string){
  selectedCategory.value = catName;
  items.value= [];
  const genders = await loadGendersForCategory(catName);
  const sizes = await loadSizesForCategory(catName);
  if (selectedCategory.value !== catName) return;
  visibleGenders.value = genders;
  visibleSizes.value = sizes;
  fetchCategoryDetails(catName);
  for(const gender of visibleGenders.value){  
    items.value.push(
      sizes.map((size:string) => ({
        gender: gender,
        name: selectedCategory.value,
        hasSize: true,
        size:size,
        quantity: 0,
      }))
    )
  }
}

watch(
  [selectedCategory],
  () => {
  },
  { immediate: true },
);

// Gets details for category
async function fetchCategoryDetails(category: string) {
  try {
    const data = await apiFetch<CategoryDetail[]>("/api/inventory", {
      params: { category },
    });
    const fallbackGenders =
       (visibleGenders.value || []).map((gender) => ({
            name: gender,
            info: getDefaultSizesForCategory(category).map((size) => ({
              size,
              quantity: 0,
            })),
          }));
    const normalizedData =
      data.length > 0
        ? data.map((entry) => ({
            ...entry,
            genders: normalizeGenderSizes(category, entry.genders ?? []),
          }))
        : [{ category, quantity: 0, genders: fallbackGenders }];

    categoryDetails.value = {
      catDetails: normalizedData,
    };
    console.log("After fetch:",visibleGenders.value)
    console.log(normalizedData)
  } catch (err) {
    console.error("Error fetching category details:", err);
    categoryDetails.value = { catDetails: [] };
  }
}

async function confirmAddition() {
  additionPreviewItems.value = [];
  const additions = items.value.flatMap((gender) => gender.filter((i) => i.quantity > 0));
  if (!additions.length) {
    showEmptyInputError.value = true;
    return;
  }
  pendingAdditionPayloads.value = additions;
  for(const addition of additions){
    additionPreviewItems.value.push({
      ...addition,
      category:selectedCategory.value
    })
  }
  
  showAdditionConfirmPopup.value = true;
}

async function confirmPendingAdditions() {
  showAdditionConfirmPopup.value = false;
  if (!pendingAdditionPayloads.value.length) return;

  try {
    for (const body of pendingAdditionPayloads.value) {
      console.log(body);
      await apiFetch("/api/inventory", {
        method: "POST",
        credentials: "include",
        body: {
          ...body,
          category: selectedCategory.value,
          size: body.size  
        },
      });
    }
    await getInventory();
    await fetchCategoryDetails(selectedCategory.value);
    pendingAdditionPayloads.value = [];
    additionPreviewItems.value = [];
    selectCategory(selectedCategory.value);
    showAdditionSuccessPopup.value = true;
  } catch (err: unknown) {
    console.error("Error adding item:", err);
    addErrorMessage.value = formatApiError(
      err,
      "The item could not be saved. Please try again.",
    );
  }
}
async function getInventory() {
  try {

    inventory.value = await (apiFetch as any)("/api/inventory", {
      method: "GET",
    });
  } catch (error) {
    console.error("Fetch error:", error);
  }
}

// Refetch category details when inventory updates (e.g. after adding)
watch(
  inventory,
  () => {
    if (selectedCategory.value) {
      fetchCategoryDetails(selectedCategory.value);
    }
  },
  { deep: true },
);
</script>
