<template>
  <div class="p-4 md:p-8 bg-gray-100 min-h-[calc(100vh-130px)] flex items-center justify-center">
    <div v-if="!validCode" class="bg-white rounded shadow p-6 max-w-md">
      <h1 class="text-xl font-semibold mb-2">Unknown item</h1>
      <p class="text-gray-600 mb-4">No item matches the code "{{ code }}".</p>
      <NuxtLink v-if="isAdmin" to="/qr-code" class="text-blue-600 underline">Back to QR codes</NuxtLink>
    </div>

    <form v-else class="bg-white rounded shadow p-6 sm:p-8 w-full max-w-lg flex flex-col gap-6 text-xl" @submit.prevent="confirmAddition">
      <h1 class="text-2xl font-semibold">{{ isRemoval ? 'Remove from inventory' : 'Add to inventory' }}</h1>

      <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-xl break-words min-w-0">
        <dt class="font-medium">Item type</dt><dd>{{ item.category }}</dd>
        <template v-if="item.size"><dt class="font-medium">Size</dt><dd>{{ item.size }}</dd></template>
        <template v-if="item.gender"><dt class="font-medium">Gender</dt><dd>{{ item.gender }}</dd></template>
      </dl>

      <label class="flex flex-col gap-2 text-xl">
        Quantity
        <input v-model.number="quantity" type="number" min="1" step="1" class="border rounded px-3 py-3 w-full min-w-0 text-xl" />
      </label>

      <button
        type="submit"
        :disabled="submitting"
        class="bg-blue-600 text-white rounded px-4 py-3 text-xl disabled:opacity-50"
      >
        {{ submitting ? "Saving..." : (isRemoval ? "Remove" : "Add") }}
      </button>
    </form>

    <!-- Addition success popup -->
    <div
      v-if="showSuccessPopup"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      role="alertdialog"
      aria-labelledby="success-title"
      aria-describedby="success-message"
    >
      <div class="bg-white rounded-lg p-6 w-[calc(100%_-_2rem)] max-w-lg max-h-[calc(100dvh_-_2rem)] overflow-y-auto shadow-xl">
        <h2 id="success-title" class="text-lg font-semibold text-green-600">Success</h2>
        <p id="success-message" class="text-sm text-gray-700">
          {{ isRemoval ? 'The items were removed from the inventory.' : 'Your addition has been added to the inventory.' }}
        </p>
        <div class="mt-4 flex justify-end gap-2">
          <button
            type="button"
            class="px-4 py-2 rounded-md bg-green-600 text-white font-semibold hover:bg-green-700"
            @click="showSuccessPopup = false"
          >
            Ok
          </button>
        </div>
      </div>
    </div>

    <!-- Empty/invalid input error popup -->
    <div
      v-if="showEmptyInputError"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      role="alertdialog"
      aria-labelledby="error-title"
      aria-describedby="error-message"
    >
      <div class="bg-white rounded-lg p-6 w-[calc(100%_-_2rem)] max-w-lg max-h-[calc(100dvh_-_2rem)] overflow-y-auto shadow-xl">
        <h2 id="error-title" class="text-lg font-semibold text-red-600">Missing Information</h2>
        <p id="error-message" class="text-sm text-gray-700">
          Please enter a quantity of 1 or greater.
        </p>
        <div class="mt-4 flex justify-end gap-2">
          <button
            type="button"
            class="px-4 py-2 rounded-md bg-green-600 text-white font-semibold hover:bg-green-700"
            @click="showEmptyInputError = false"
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
      <div class="bg-white rounded-lg p-6 w-[calc(100%_-_2rem)] max-w-lg max-h-[calc(100dvh_-_2rem)] overflow-y-auto shadow-xl">
        <h2 id="add-error-title" class="text-lg font-semibold text-red-600">
         {{ isRemoval ? 'Could not remove item' : 'Could not add item' }}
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
      v-if="showConfirmPopup && item"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      role="alertdialog"
      aria-labelledby="confirm-addition-title"
      aria-describedby="confirm-addition-message"
    >
      <div class="bg-white rounded-lg p-6 w-[calc(100%_-_2rem)] max-w-lg max-h-[calc(100dvh_-_2rem)] overflow-y-auto shadow-xl">
        <h2 id="confirm-addition-title" class="text-xl font-semibold text-gray-900">
          {{ isRemoval ? 'Confirm Removal' : 'Confirm Addition' }}
        </h2>
        <p id="confirm-addition-message" class="text-lg text-gray-700">
          {{ isRemoval ? 'Please confirm the following removal details are correct.' : 'Please confirm the following addition details are correct.' }}
        </p>
        <ul class="mt-2 pl-5 list-disc text-lg text-gray-700 break-words">
          <li>
            <strong>{{ item.category }}</strong>
            <span v-if="item.gender"> - {{ item.gender }}</span>
            <span v-if="item.size"> - {{ item.size }}</span>
            : {{ quantity }}
          </li>
        </ul>
        <div class="mt-4 flex flex-col sm:flex-row justify-end gap-3 [&>button]:min-h-12 [&>button]:text-lg">
          <button
            type="button"
            class="px-4 py-2 rounded-md bg-gray-300 text-gray-800 font-semibold hover:bg-gray-400"
            @click="showConfirmPopup = false"
          >
            Go Back
          </button>
          <button
            type="button"
            :disabled="submitting"
            class="px-4 py-2 rounded-md bg-green-600 text-white font-semibold hover:bg-green-700 disabled:opacity-50"
            @click="addToInventory"
          >
            {{ isRemoval ? 'Confirm Removal' : 'Confirm Addition' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatApiError } from "../../utils/format-api-error";
import { authClient } from "../../lib/auth-client";
import { useAuthenticatedFetch } from "../../composables/useAuthenticatedFetch";

const route = useRoute();
const code = computed(() => String(route.params.code));
const isRemoval = computed(() => code.value.endsWith('-r'))
const baseCode = computed(() => code.value.replace(/-r$/, ''))
const apiFetch = useAuthenticatedFetch();
const sessionState = authClient.useSession();
const isAdmin = computed(() => sessionState.value?.data?.user.role === "admin");
type QRItem = { code: string; category: string; gender: string; size: string };
const { data: item, error } = await useAsyncData(
  () => `qr-item:${baseCode.value}`,
  () => apiFetch<QRItem>(`/api/qr-codes/${encodeURIComponent(baseCode.value)}`),
);
if (error.value && error.value.statusCode !== 404) throw createError(error.value);

const codeList = ref([]);
const categories=ref(["Shirts", "Pants", "Jackets", "Dresses"]);
const apparelSizes=ref(["XS", "S", "M", "L", "XL", "2XL","3XL", "4XL+"]);
const genders=ref(["Male", "Female", "Child"]);

for(const c of categories.value){
  for(const a of apparelSizes.value){
    for(const g of genders.value){
      codeList.value.push(c+a+g);
    }
  }
}
const validCode = computed(() => {
  return codeList.value.includes(baseCode.value);
})


const quantity = ref(1);
const submitting = ref(false);
const showConfirmPopup = ref(false);
const showSuccessPopup = ref(false);
const showEmptyInputError = ref(false);
const addErrorMessage = ref("");

// Validates the quantity, then asks the user to confirm
function confirmAddition() {
  if (!Number.isInteger(quantity.value) || quantity.value < 1) {
    showEmptyInputError.value = true;
    return;
  }
  showConfirmPopup.value = true;
}

async function addToInventory() {
  if (!item.value) return;
  submitting.value = true;
  try {
    await apiFetch(`/api/qr-codes/${encodeURIComponent(baseCode.value)}`, {
     method: isRemoval.value ? "DELETE" : "POST",
     body: { quantity: quantity.value },
     });
    showConfirmPopup.value = false;
    quantity.value = 1;
    showSuccessPopup.value = true;
  } catch (err: unknown) {
    showConfirmPopup.value = false;
    addErrorMessage.value = formatApiError(err, "The item could not be saved. Please try again.");
  } finally {
    submitting.value = false;
  }
}
</script>
