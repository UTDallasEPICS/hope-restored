<template>
  <div
    class="checkout-page flex flex-col w-full min-h-0 flex-1 lg:min-h-0 lg:h-[calc(100vh-130px)] lg:max-h-[calc(100vh-130px)] lg:overflow-hidden"
  >
    <div
      class="flex flex-col flex-1 min-h-0 overflow-hidden bg-gray-100 p-3 sm:p-4 md:p-6 lg:p-8 gap-3 sm:gap-4 font-sans"
    >
      <!-- Top 1/3: Category selection -->
      <CategorySelector
        :categories="categories"
        :selected-category="selectedCategory"
        title="Select a Category to Remove"
        aria-label="Checkout categories"
        mobile-placeholder="Select category"
        @select="selectCategory"
      />

      <div
        v-if="inventoryLoadError"
        class="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        role="alert"
      >
        <p>{{ inventoryLoadError }}</p>
        <NuxtLink
          v-if="inventoryAuthStatus === 401"
          to="/login"
          class="mt-2 inline-block font-semibold text-indigo-700 underline"
        >
          Go to login
        </NuxtLink>
        <button
          v-else
          type="button"
          class="mt-2 inline-block font-semibold text-indigo-700 underline"
          @click="loadInventory"
        >
          Try again
        </button>
      </div>

      <!-- Bottom 2/3 -->
      <section
        class="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 lg:gap-6 flex-1 min-h-0 items-stretch"
        :class="!selectedCategory ? 'grid-rows-2 lg:grid-rows-none' : ''"
      >
        <!-- LEFT: inventory for selected category -->
        <InventoryPanel
          class="order-2 lg:order-1"
          :selected-category="selectedCategory"
          :category-details="categoryDetails"
          :visible-genders="visibleGenders"
          :visible-sizes="visibleSizes"
        />

        <!-- RIGHT: removal form first on mobile -->
        <div
          class="checkout-panel checkout-panel--form order-1 lg:order-2 min-w-0 h-full min-h-0 flex flex-col"
        >
          <InOutForm
            class="h-full min-h-0"
            :inForm="false"
            :selectedCategory="selectedCategory"
            :submitForm="openCheckoutConfirm"
            :visibleGenders="visibleGenders"
            :sizes="visibleSizes"
            :items="items"
            empty-prompt="Select a category above to view inventory"
          />
        </div>
      </section>
    </div>

    <!-- Confirm Modal -->
    <div
      v-if="showCheckoutConfirm"
      class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
    >
      <div class="bg-white rounded-lg p-5 w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto">
        <h3 class="text-lg font-semibold text-gray-900">Confirm Removal</h3>

        <ul
          v-if="removedList.length"
          class="mt-3 space-y-1 text-sm text-gray-700"
        >
          <li v-for="(line, idx) in removedList" :key="idx">
            {{ line }}
          </li>
        </ul>

        <div class="mt-4 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
          <button
            type="button"
            class="w-full sm:w-auto px-4 py-2.5 rounded-md bg-gray-200 text-gray-800 font-semibold hover:bg-gray-300 min-h-[2.75rem]"
            @click="showCheckoutConfirm = false"
          >
            No
          </button>
          <button
            type="button"
            class="w-full sm:w-auto px-4 py-2.5 rounded-md bg-red-600 text-white font-semibold hover:bg-red-700 min-h-[2.75rem]"
            @click="confirmCheckout"
          >
            Yes
          </button>
        </div>
      </div>
    </div>

    <!-- Success Modal -->
    <div
      v-if="showRemovedModal"
      class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
    >
      <div class="bg-white rounded-lg p-5 w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto">
        <h3 class="text-lg font-semibold text-gray-900">
          Removed from Inventory
        </h3>

        <ul class="mt-3 space-y-1 text-sm text-gray-700">
          <li v-for="(line, idx) in removedListServer" :key="idx">
            {{ line }}
          </li>
        </ul>

        <div class="mt-4 flex flex-col sm:flex-row gap-2">
          <button
            class="w-full sm:flex-1 px-4 py-2.5 rounded-md bg-indigo-600 text-white font-semibold hover:bg-indigo-700 min-h-[2.75rem]"
            @click="newCheckout"
          >
            NEW CHECKOUT
          </button>
          <button
            class="w-full sm:flex-1 px-4 py-2.5 rounded-md bg-gray-200 text-gray-800 font-semibold hover:bg-gray-300 min-h-[2.75rem]"
            @click="goToInventory"
          >
            GO TO INVENTORY
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthenticatedFetch } from "~/composables/useAuthenticatedFetch";
const apiFetch = useAuthenticatedFetch();
import {
  ref,
  computed,
  watch,
  onMounted,
} from "vue";
import { useRouter } from "vue-router";
import InOutForm from "../components/Inventory/InOutForm.vue";
import InventoryPanel from "../components/Inventory/InventoryPanel.vue";
import {
  getDefaultSizesForCategory,
  normalizeGenderSizes,
} from "../composables/inventorySizes";

type InventoryInfoRow = {
  size: string;
  quantity: number;
};

type InventoryGenderGroup = {
  name: string;
  info: InventoryInfoRow[];
};

type InventoryCategoryGroup = {
  category: string;
  quantity: number;
  genders: InventoryGenderGroup[];
};

type CheckoutItem = {
  name: string;
  gender:string;
  hasSize: boolean;
  size: string;
  quantity: number;
  otherItemName: string;
};

const router = useRouter();

const inventoryLoadError = ref("");
const inventoryAuthStatus = ref<number | null>(null);

function getErrorStatus(error: unknown) {
  return (
    (error as { status?: number; statusCode?: number })?.statusCode ??
    (error as { status?: number; statusCode?: number })?.status ??
    null
  );
}

function setInventoryAuthError(error: unknown) {
  const status = getErrorStatus(error);
  if (status !== 401 && status !== 403) return false;
  inventoryAuthStatus.value = status;
  if (status === 401) {
    inventoryLoadError.value =
      "You are not signed in (or your session expired). Log in again to use Checkout.";
  } else {
    inventoryLoadError.value =
      "Your account does not have staff access. Add your email to BETTER_AUTH_STAFF_EMAILS or BETTER_AUTH_ADMIN_EMAILS in admin/.env.";
  }
  return true;
}

/* ----------------------
   Basic Form State
---------------------- */

const selectedGender = ref("Male");
const selectedCategory = ref("");

const personName = ref("");
const todayDate = ref(new Date().toISOString().split("T")[0]);
const visibleGenders = ref<string[]>([]);
const visibleSizes = ref<string[]>([]);

type CategoryRecord = { id: string; sizes: string[]; genders: string[] };
const categoryRecords = ref<CategoryRecord[]>([]);
const categories = computed(() => categoryRecords.value.map((c:CategoryRecord) => c.id));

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
const items = ref<CheckoutItem[][]>([]);

async function selectCategory(catName:string){
  selectedCategory.value = catName;
  items.value= [];
  if (!catName) {
    return;
  }
  const genders = await loadGendersForCategory(catName);
  const sizes = await loadSizesForCategory(catName);
  if (selectedCategory.value !== catName) return;
  visibleGenders.value = genders;
  visibleSizes.value = sizes;
  fetchCategoryDetails(catName);
    for(const gender of visibleGenders.value){
    items.value.push(
      visibleSizes.value.map((size:string) => ({
        gender: gender,
        name: selectedCategory.value,
        hasSize: true,
        size:size,
        quantity: 0,
        otherItemName: ""
      }))
    )
  }
}


/* ----------------------
   Inventory
---------------------- */

const availableMap = ref<Record<string, number>>({});

const loadingInventory = ref(false);

const categoryDetails = ref<{ catDetails: InventoryCategoryGroup[] }>({
  catDetails: [],
});

// Gets details for the selected category, mirroring inventory.vue's fetchCategoryDetails
async function fetchCategoryDetails(category: string) {
  loadingInventory.value = true;
  inventoryLoadError.value = "";
  inventoryAuthStatus.value = null;
  try {
    const data = await $fetch<InventoryCategoryGroup[]>("/api/inventory", {
      params: { category },
    });

    // Build the raw lookup map (used for checkout availability validation) straight from the DB response
    const InventoryInfo: InventoryCategoryGroup =
      data.length > 0 ? data[0] : { category, quantity: 0, genders: [] };
    const map: Record<string, number> = {};
    for (const gender of InventoryInfo.genders) {
      for (const row of gender.info) {
        map[category + gender.name + row.size] = row.quantity;
      }
    }
    availableMap.value = map;

    const fallbackGenders =
      visibleGenders.value.map((gender:string) => ({
            name: gender,
            info: visibleSizes.value.map((size:string) => ({
              size,
              quantity: 0,
            })),
          }));
    const normalizedData =
      data.length > 0
        ? data.map((entry) => ({
            ...entry,
            genders: normalizeGenderSizes(category, entry.genders ?? [], visibleSizes.value),
          }))
        : [{ category, quantity: 0, genders: fallbackGenders }];

    categoryDetails.value = { catDetails: normalizedData };
  } catch (err) {
    if (setInventoryAuthError(err)) {
      loadingInventory.value = false;
      return;
    }
    console.error("Error fetching category details:", err);
    categoryDetails.value = { catDetails: [] };
    availableMap.value = {};
  }
  loadingInventory.value = false;
}

// Retry the currently selected category's data (used by the error banner's "Try again")
async function loadInventory() {
  if (selectedCategory.value) {
    await fetchCategoryDetails(selectedCategory.value);
  }
}

/* ----------------------
   Checkout Logic
---------------------- */

const showCheckoutConfirm = ref(false);
const showRemovedModal = ref(false);
const removedListServer = ref<string[]>([]);

const removedList = computed(() =>
  items.value.flatMap((gender) => gender.filter((i) => i.quantity > 0).map((i) =>
      ` ${i.quantity} ${i.gender} ${i.name} (${i.size})`,
    ),)
    
);

function openCheckoutConfirm() {
  const removals = items.value.flatMap((gender) => gender.filter((i) => i.quantity > 0));
  if (!removals.length) {
    alert("No items selected.");
    return;
  }
  for (const r of removals) {
    if (r.name === "Other Items") {
      if(!availableMap.value[r.name+r.gender+r.otherItemName] || r.quantity > availableMap.value[r.name+r.gender+r.otherItemName]){
        alert(`${r.name} ${r.gender} ${r.otherItemName}: Requested ${r.quantity}, Available ${availableMap.value[r.name+r.gender+r.otherItemName]?availableMap.value[r.name+r.gender+r.otherItemName]: '0'}`);
        return;
      }
      
    }
    else{
      const requestedGender = r.gender;
      const available =
        (availableMap.value[r.name + requestedGender + r.size] ?? 0) +
          ((availableMap.value[r.name + "" + r.size] ?? 0));
      if (r.quantity > available) {
        alert(`${r.gender} ${r.name} ${r.size}: Requested ${r.quantity}, Available ${available}`);
        return;
      }
    }
    
  }

  showCheckoutConfirm.value = true;
}

async function confirmCheckout() {
  showCheckoutConfirm.value = false;

  const removals = items.value.flatMap((gender) => gender.filter((i) => i.quantity > 0))
    .map((i) =>
       ({
            category: i.name,
            size: i.size,
            quantity: i.quantity,
            gender: i.gender,
          }),
    );

  try {
    await apiFetch("/api/checkout", {
      method: "POST",
      body: { removals },
    });
  } catch (error) {
    if (setInventoryAuthError(error)) return;
    console.error("Checkout request failed", error);
    alert("Checkout failed. Please try again.");
    return;
  }

  // Refresh local inventory display after successful checkout
  await loadInventory();
  if (selectedCategory.value) {
    selectCategory(selectedCategory.value);
  }

  removedListServer.value = removals.map((r) =>
    ` ${r.quantity} ${r.gender} ${r.category} (${r.size})`,
  );

  showRemovedModal.value = true;
}

function newCheckout() {
  showRemovedModal.value = false;
  if (selectedCategory.value) {
    selectCategory(selectedCategory.value);
  }
}

function goToInventory() {
  router.push("/inventory");
}
</script>
