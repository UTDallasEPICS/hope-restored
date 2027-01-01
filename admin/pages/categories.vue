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
          <div v-if="sizeType != ''" >
            <h1> List of included sizes:</h1>
            <div 
              class="grid grid-rows-8 grid-flow-col auto-cols-[100px] gap-1 overflow-x-auto"
            >
              <div v-for="(_,idx) in sizeEntries" :key="idx" class="bg-gray-200 rounded-md flex px-1 relative group">
                <button
                  type="button"
                  class="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 z-10
                        h-4 w-4 rounded-full bg-indigo-500 text-white text-[0.7rem] leading-none
                        flex items-center justify-center shadow
                        opacity-0 group-hover:opacity-100 focus:opacity-100
                        [@media(hover:none)]:opacity-100
                        transition-opacity"
                  title="Insert size here"
                  aria-label="Insert size before this one"
                  @click="addNewSize(false, idx)"
                >
                  +
                </button>
                
                <input 
                  class=" text-center w-full"
                  v-model="sizeEntries[idx]"
                />
                <button type="button" @click="removeSize(idx)"> x </button>
              </div>
              <button type=button class="bg-gray-200 rounded-md text-center w-full" @click="addNewSize(false,sizeEntries.length)">
                +
              </button>
            </div>
          </div>
          
          <div>
            <fieldset :disabled="creating || loadingGenders">
              <legend class="text-sm mb-1">Genders (select at least one)</legend>
              <p v-if="loadingGenders" class="text-sm text-gray-500">Loading genders...</p>
              <p v-else-if="genderError" class="text-red-600 text-sm" role="alert">
                {{ genderError }}
                <button type="button" class="underline" @click="loadGenders">Retry</button>
              </p>
              <label v-for="g in genderOptions" :key="g.id" class="mr-4 text-sm">
                <input type="checkbox" :value="g" v-model="selectedGenders" /> {{ g }}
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
              <th class="py-2">Name</th><th>Sizes</th><th>Genders</th><th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in categories" :key="c.id" class="border-b border-gray-100">
              <td class="py-2">{{ c.id }}</td>
              <td>
                <span> {{ c.sizes.map((s:string) => s).join(', ') || 'None' }}</span>
              </td>
              <td>
                <span>{{ c.genders.map((g:string) => g).join(', ') || 'None' }}</span>
              </td>
              <td class="text-right">
                <div>
                  <button type="button" @click="prepUpdateCategory(c)" :disabled="deleting || loadingCategories" class="text-blue-600 font-semibold disabled:opacity-50 mx-2">Update</button>
                  <button type="button" @click="categoryToDelete = c" :disabled="deleting || loadingCategories" class="text-red-600 font-semibold disabled:opacity-50 mx-2">Delete</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
    <div v-if="categoryToDelete" class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" role="alertdialog" aria-modal="true" aria-labelledby="delete-category-title">
      <div class="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full">
        <h2 id="delete-category-title" class="font-bold text-lg">Delete {{ categoryToDelete.id }}?</h2>
        <p class="my-4">Removes Category from inventory. Reports of Category remain unchanged.</p>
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
  <div v-if="SuccessPopup">
    <Popup
      :category="popupCat"
      :update="popupType"
      :close="closePopup"
    />
  </div>
  <div v-if="categoryToUpdate"class="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" role="alertdialog" aria-modal="true" aria-labelledby="update-category-title">
    <div class="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full">
      <h2 id="update-category-title" class="font-bold text-lg">Update {{ categoryToUpdate.id }}</h2>

      <!-- modal for updating category  -->
      <section class="bg-white border border-gray-200 rounded-lg shadow-sm p-5">
        <h1 class="text-2xl font-bold text-indigo-600 mb-4">Update Category</h1>
        <p v-if="updateError" class="text-red-600 text-sm mb-3" role="alert">{{ updateError }}</p>
        <p v-if="updateSuccess" class="text-green-700 text-sm mb-3" role="status">Category updated successfully.</p>
        <form @submit.prevent="handleCreate" class="flex flex-col gap-3 max-w-md">
          <h1 type="text" placeholder="Category name" aria-label="Category name" class="field" :disabled="creating">
            {{ updatingName }}
          </h1>
          <div>
            <h1> List of included sizes:</h1>
            <div 
              class="grid grid-rows-8 grid-flow-col auto-cols-[100px] gap-1 overflow-x-auto"
            >
              <div v-for="(_,idx) in updatingSizes" :key="idx" class="relative group bg-gray-200 rounded-md flex px-1">         
                 <button
                    type="button"
                    class="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 z-10
                          h-4 w-4 rounded-full bg-indigo-500 text-white text-[0.7rem] leading-none
                          flex items-center justify-center shadow
                          opacity-0 group-hover:opacity-100 focus:opacity-100
                          [@media(hover:none)]:opacity-100
                          transition-opacity"
                    title="Insert size here"
                    aria-label="Insert size before this one"
                    @click="addNewSize(true, idx)"
                  >
                    +
                  </button>
                
                <input 
                  class=" text-center w-full"
                  v-model="updatingSizes[idx]"
                />
                <button type="button" @click="removeSize(idx,true)"> x </button>
              </div>
              <button type=button class="bg-gray-200 rounded-md text-center w-full" @click="addNewSize(true,updatingSizes.length)">
                +
              </button>
            </div>
          </div>      
          <div>
            <fieldset :disabled="creating || loadingGenders">
              <legend class="text-sm mb-1">Genders (select at least one)</legend>
              <p v-if="loadingGenders" class="text-sm text-gray-500">Loading genders...</p>
              <p v-else-if="genderError" class="text-red-600 text-sm" role="alert">
                {{ genderError }}
                <button type="button" class="underline" @click="loadGenders">Retry</button>
              </p>
              <label v-for="g in genderOptions" :key="g.id" class="mr-4 text-sm">
                <input type="checkbox" :value="g" v-model="updatingGenders" /> {{ g }}
              </label>
            </fieldset>
          </div>
        </form>
      </section>
      <div class="flex justify-center mt-3 gap-3">
        <button type="button" @click="categoryToUpdate = null; deleteError = ''" :disabled="deleting" class="px-4 py-2 rounded-md border border-gray-300">Cancel</button>
        <button type="button" @click="updateCategory" :disabled="deleting" class="px-4 py-2 rounded-md bg-blue-600 text-white font-semibold disabled:opacity-50">
          {{ updating ? "Updating..." : "Update" }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useAuthenticatedFetch } from "~/composables/useAuthenticatedFetch";
import { formatApiError } from "~/utils/format-api-error";
import Popup from "../components/Popup.vue";

type DisplayCategory = string & { genders: string[]; sizes:string[] };
type CreatedCategory = string & { genders: string[]; sizes:string[] };



const defaultSizes = new Map<string, string[]>();
defaultSizes.set("Lettered", ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL+"])
defaultSizes.set("Numbered", (() => {
  const arr = [];
  for (let n = 5; n <= 14.5; n += 0.5) arr.push(String(n));
    return arr;
})())
defaultSizes.set("None", [])
defaultSizes.set("Custom", []);

const sizeTypes = ["Lettered", "Numbered", "None", "Custom"];
const sizeEntries = ref<string[]>([]);
const apiFetch = useAuthenticatedFetch();
const genderOptions = ref<string[]>(["Male", "Female", "Unisex","Child"]);
const catName = ref("");
const sizeType = ref("");
const selectedGenders = ref<number[]>([]);
const error = ref("");
const createSuccess = ref(false);
const categories = ref<DisplayCategory[]>([]);
const loadingCategories = ref(true);
const loadingGenders = ref(false);
const listError = ref("");
const genderError = ref("");
const creating = ref(false);
const deleting = ref(false);
const deleteError = ref("");
const categoryToDelete = ref<DisplayCategory | null>(null);
const categoryToUpdate = ref<DisplayCategory | null>(null);
const updating = ref(false);
const updatingName = ref("");
const updatingSizes = ref<string[]>([])
const updatingGenders= ref<string[]>([])
const updateError = ref("");
const updateSuccess = ref(false);
const SuccessPopup = ref(false);
const popupType = ref(false);
const popupCat = ref("")

function closePopup(){
  popupCat.value="";
  popupType.value=false;
  SuccessPopup.value=false; 
}

async function loadCategories() {
  loadingCategories.value = true;
  listError.value = "";
  try {
    const data = await apiFetch("/api/categories");
    categories.value = data;
  } catch (err) {
    console.error("Error loading categories:", err);
    listError.value = formatApiError(err, "Could not load categories.");
  } finally {
    loadingCategories.value = false;
  }
}

function resetStatuses(){
  error.value = ""
  createSuccess.value = false
  deleteError.value =""
  updateError.value = ""
  updateSuccess.value = false;
}

onMounted(() => {
  void loadCategories();
});

watch(sizeType, (newVal:string) =>{
  if(newVal !== "Custom"){
    const mapVal = defaultSizes.get(newVal)
    sizeEntries.value = mapVal? [...mapVal] : undefined
  }
    
})

async function handleCreate() {
  if (creating.value || loadingCategories.value || listError.value || loadingGenders.value || genderError.value) return;
  resetStatuses()
  createSuccess.value = false;

  if (!catName.value.trim() || !sizeType.value || selectedGenders.value.length === 0) {
    error.value = "Name, size type, and at least one gender are required.";
    return;
  }
  if (categories.value.some((c) => c.id.toLowerCase() === catName.value.trim().toLowerCase())) {
    error.value = "That category already exists.";
    return;
  }
  if(duplicateSizes(false)){
    error.value = "Sizes cannot have duplicates"
    return;
  }
  creating.value = true;
  try {
    await apiFetch<CreatedCategory>("/api/categories", {
      method: "POST",
      credentials: "include",
      body: { catName: catName.value.trim(), sizes: sizeEntries.value, genderIds: selectedGenders.value },
    });
    await loadCategories()
    selectedGenders.value = [];
    createSuccess.value = true;
    catName.value = ""
    sizeType.value = ""
  } catch (err) {
    console.error("Error creating category:", err);
    error.value = formatApiError(err, "Could not create category.");
  } finally {
    creating.value = false;
  }
}

async function removeCategory() {
  if (!categoryToDelete.value || deleting.value) return;
  resetStatuses()
  const id = categoryToDelete.value.id;
  deleting.value = true;
  deleteError.value = "";
  try {
    await apiFetch(`/api/categories/${id}`, { 
      method: "DELETE", 
      credentials: "include",
    });
    await loadCategories()
    popupCat.value = id;
    popupType.value = false;
    SuccessPopup.value = true;
    categoryToDelete.value = null;
  } catch (err) {
    SuccessPopup.value = false;
    console.error("Error deleting category:", err);
    deleteError.value = formatApiError(err, "Could not delete category.");
  } finally {
    deleting.value = false;
  }
}

function addNewSize(updating:boolean = false, index?: number){;
  if(!updating){
    sizeType.value = "Custom";
    sizeEntries.value.splice(index ?? sizeEntries.value, 0, "");
  }else{
    updatingSizes.value.splice(index ?? sizeEntries.value, 0, "");
  }
}

function removeSize(idx:number, update:boolean = false){
  if(!update){
    sizeType.value = "Custom"
    sizeEntries.value.splice(idx,1)
  }else{
    updatingSizes.value.splice(idx,1);
  }   
}

function prepUpdateCategory(cat:DisplayCategory){
  resetStatuses()
  updatingName.value = cat.id;
  updatingGenders.value = cat.genders;
  updatingSizes.value = cat.sizes.map((s) => s);
  categoryToUpdate.value = cat
}

function duplicateSizes(updating:boolean){
  if(!updating) {
    sizeEntries.value = sizeEntries.value.filter((i:string) => i.trim().length > 0)
    const sizeSet = new Set(sizeEntries.value)
    return sizeSet.size != sizeEntries.value.length
  }else{
    updatingSizes.value = updatingSizes.value.filter((i:string) => i.trim().length > 0)
    const sizeSet = new Set(updatingSizes.value)
    return sizeSet.size != updatingSizes.value.length
  }
}

async function updateCategory(){
  if (!categoryToUpdate.value || updating.value) return; 
  resetStatuses()
  if(duplicateSizes(true) ){
     updateError.value = "Sizes cannot have duplicates"
    return;
  }
  if(updatingGenders.value.length === 0){
    updateError.value = "Must have at least one gender selected"
    return;
  }
  updating.value = true;
  const id = updatingName.value;
  try {
    await apiFetch(`/api/categories/${id}`, { 
      method: "PATCH", 
      credentials: "include",
      body:{
        sizes:updatingSizes.value,
        genders:updatingGenders.value
      }
    });
    await loadCategories();
    updateSuccess.value = true
    popupCat.value = categoryToUpdate.value.id
    popupType.value = true;
    SuccessPopup.value = true;
    categoryToUpdate.value = null;
  } catch (err) {
    SuccessPopup.value = false;
    console.error("Error updating category:", err);
    updateError.value = formatApiError(err, "Could not update category.");
  } finally {
    updating.value = false;
  }
}

</script>

<style scoped>
.field { width: 100%; padding: 0.6rem 0.8rem; border: 1px solid #d1d5db; border-radius: 0.375rem; }
.btn { padding: 0.7rem 1rem; font-weight: 600; color: #fff; background: #2563eb; border-radius: 0.375rem; }
.btn:hover { background: #1d4ed8; }
</style>