<template>
  <div class="bg-gray-100 min-h-screen px-4 py-6 md:px-8 font-sans">
    <div class="max-w-4xl mx-auto flex flex-col gap-6">

      <section class="bg-white border border-gray-200 rounded-lg shadow-sm p-5">
        <h1 class="text-2xl font-bold text-indigo-600 mb-4">Create Category</h1>
        <p v-if="error" class="text-red-600 text-sm mb-3" role="alert">{{ error }}</p>
        <p v-if="createSuccess" class="text-green-700 text-sm mb-3" role="status">Category created successfully.</p>

        <form @submit.prevent="handleCreate" class="flex flex-col gap-3 max-w-md">
          <input v-model="catName" type="text" placeholder="Category name" aria-label="Category name" class="field" :disabled="creating" />

          <select v-model="sizeType" aria-label="Size type" class="field" :disabled="creating">
            <option value="">Select size type</option>
            <option v-for="s in sizeTypes" :key="s" :value="s">{{ s }}</option>
          </select>

          <div>
            <fieldset :disabled="creating || loadingGenders">
              <legend class="text-sm mb-1">Genders (select at least one)</legend>
              <p v-if="loadingGenders" class="text-sm text-gray-500">Loading genders...</p>
              <p v-else-if="genderError" class="text-red-600 text-sm" role="alert">
                {{ genderError }}
                <button type="button" class="underline" @click="loadGenders">Retry</button>
              </p>
              <p v-else-if="genderOptions.length === 0" class="text-sm text-gray-500">
                No genders available. Add gender records before creating a category.
              </p>
              <label v-for="g in genderOptions" :key="g.id" class="mr-4 text-sm">
                <input type="checkbox" :value="g.id" v-model="selectedGenders" /> {{ g.gender_name }}
              </label>
            </fieldset>
          </div>

          <button type="submit" class="btn disabled:opacity-50" :disabled="creating || loadingCategories || !!listError || loadingGenders || !!genderError || genderOptions.length === 0">
            {{ creating ? "Creating..." : "Create Category" }}
          </button>
        </form>
      </section>

      <section class="bg-white border border-gray-200 rounded-lg shadow-sm p-5">
        <h2 class="text-xl font-bold text-indigo-600 mb-4">Existing Categories</h2>
        <p v-if="listError" class="text-red-600 text-sm mb-3" role="alert">
          {{ listError }} <button type="button" class="underline" @click="loadCategories">Retry</button>
        </p>
        <p v-if="loadingCategories" class="text-gray-500 text-sm" role="status">Loading categories...</p>
        <p v-else-if="!listError && categories.length === 0" class="text-gray-500 text-sm">No categories found.</p>
        <table v-if="categories.length" class="w-full text-sm">
          <thead>
            <tr class="text-left border-b border-gray-200">
              <th class="py-2">Name</th><th>Size type</th><th>Genders</th><th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in categories" :key="c.id" class="border-b border-gray-100">
              <td class="py-2">{{ c.catName }}</td>
              <td>{{ c.sizeType }}</td>
              <td>
                <span v-if="c.genderError" class="text-red-600" role="alert">
                  {{ c.genderError }}
                  <button type="button" class="underline" @click="loadCategoryGenders(c)">Retry</button>
                </span>
                <span v-else-if="c.genders === null">Loading...</span>
                <span v-else>{{ c.genders.map((g) => g.gender_name).join(', ') || 'None' }}</span>
              </td>
              <td class="text-right">
                <button type="button" @click="categoryToDelete = c" :disabled="deleting || loadingCategories" class="text-red-600 font-semibold disabled:opacity-50">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </section>

    </div>
    <div v-if="categoryToDelete" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" role="alertdialog" aria-modal="true" aria-labelledby="delete-category-title">
      <div class="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full">
        <h2 id="delete-category-title" class="font-bold text-lg">Delete {{ categoryToDelete.catName }}?</h2>
        <p class="my-4">Its gender associations will be deleted. Existing inventory records will remain unchanged.</p>
        <p v-if="deleteError" class="text-red-600 text-sm mb-3" role="alert">{{ deleteError }}</p>
        <div class="flex justify-end gap-3">
          <button type="button" @click="categoryToDelete = null; deleteError = ''" :disabled="deleting" class="px-4 py-2 rounded-md border border-gray-300">Cancel</button>
          <button type="button" @click="removeCategory" :disabled="deleting" class="px-4 py-2 rounded-md bg-red-600 text-white font-semibold disabled:opacity-50">
            {{ deleting ? "Deleting..." : "Delete" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useAuthenticatedFetch } from "~/composables/useAuthenticatedFetch";
import { formatApiError } from "~/utils/format-api-error";

type Gender = { id: number; gender_name: string };
type Category = { id: number; catName: string; sizeType: string };
type DisplayCategory = Category & { genders: Gender[] | null; genderError: string };
type CreatedCategory = Category & { genders: Gender[] };

const sizeTypes = ["Lettered", "Numbered", "None"];
const apiFetch = useAuthenticatedFetch();
const genderOptions = ref<Gender[]>([]);
const catName = ref("");
const sizeType = ref("");
const selectedGenders = ref<number[]>([]);
const error = ref("");
const createSuccess = ref(false);
const categories = ref<DisplayCategory[]>([]);
const loadingCategories = ref(true);
const loadingGenders = ref(true);
const listError = ref("");
const genderError = ref("");
const creating = ref(false);
const deleting = ref(false);
const deleteError = ref("");
const categoryToDelete = ref<DisplayCategory | null>(null);

async function loadGenders() {
  loadingGenders.value = true;
  genderError.value = "";
  try {
    genderOptions.value = await apiFetch<Gender[]>("/api/genders");
  } catch (err) {
    console.error("Error loading genders:", err);
    genderError.value = formatApiError(err, "Could not load genders.");
  } finally {
    loadingGenders.value = false;
  }
}

async function loadCategoryGenders(category: DisplayCategory) {
  category.genderError = "";
  category.genders = null;
  try {
    category.genders = await apiFetch<Gender[]>(`/api/categories/${category.id}/genders`);
  } catch (err) {
    console.error("Error loading category genders:", err);
    category.genderError = formatApiError(err, "Could not load genders.");
  }
}

async function loadCategories() {
  loadingCategories.value = true;
  listError.value = "";
  try {
    const data = await apiFetch<Category[]>("/api/categories");
    categories.value = data.map((category) => ({ ...category, genders: null, genderError: "" }));
    await Promise.all(categories.value.map(loadCategoryGenders));
  } catch (err) {
    console.error("Error loading categories:", err);
    listError.value = formatApiError(err, "Could not load categories.");
  } finally {
    loadingCategories.value = false;
  }
}

onMounted(() => {
  void loadCategories();
  void loadGenders();
});

async function handleCreate() {
  if (creating.value || loadingCategories.value || listError.value || loadingGenders.value || genderError.value) return;
  error.value = "";
  createSuccess.value = false;
  if (!catName.value.trim() || !sizeType.value || selectedGenders.value.length === 0) {
    error.value = "Name, size type, and at least one gender are required.";
    return;
  }
  if (categories.value.some((c) => c.catName.toLowerCase() === catName.value.trim().toLowerCase())) {
    error.value = "That category already exists.";
    return;
  }
  creating.value = true;
  try {
    const category = await apiFetch<CreatedCategory>("/api/categories", {
      method: "POST",
      body: { catName: catName.value.trim(), sizeType: sizeType.value, genderIds: selectedGenders.value },
    });
    categories.value.push({ ...category, genderError: "" });
    categories.value.sort((a, b) => a.catName.localeCompare(b.catName));
    catName.value = "";
    sizeType.value = "";
    selectedGenders.value = [];
    createSuccess.value = true;
  } catch (err) {
    console.error("Error creating category:", err);
    error.value = formatApiError(err, "Could not create category.");
  } finally {
    creating.value = false;
  }
}

async function removeCategory() {
  if (!categoryToDelete.value || deleting.value) return;
  const id = categoryToDelete.value.id;
  deleting.value = true;
  deleteError.value = "";
  try {
    await apiFetch(`/api/categories/${id}`, { method: "DELETE" });
    categories.value = categories.value.filter((c) => c.id !== id);
    categoryToDelete.value = null;
  } catch (err) {
    console.error("Error deleting category:", err);
    deleteError.value = formatApiError(err, "Could not delete category.");
  } finally {
    deleting.value = false;
  }
}
</script>

<style scoped>
.field { width: 100%; padding: 0.6rem 0.8rem; border: 1px solid #d1d5db; border-radius: 0.375rem; }
.btn { padding: 0.7rem 1rem; font-weight: 600; color: #fff; background: #2563eb; border-radius: 0.375rem; }
.btn:hover { background: #1d4ed8; }
</style>