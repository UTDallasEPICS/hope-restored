<template>
  <section class="flex flex-col gap-4">
    <h1
      v-if="title"
      class="font-bold text-indigo-600 text-center mt-0 mb-8 text-[clamp(1.5rem,4.5vw+0.5rem,3.15rem)]"
    >
      {{ title }}
    </h1>
    <div
      class="hidden md:grid grid-cols-3 lg:grid-cols-5 gap-2"
      role="list"
      :aria-label="ariaLabel"
    >
      <CategoryButton
        v-for="cat in cardCategories"
        :key="getCategoryLabel(cat)"
        :label="getCategoryLabel(cat)"
        :selected="selectedCategory === getCategoryLabel(cat)"
        @click="onSelect(cat)"
      >
      </CategoryButton>

      <div v-if="otherCategories.length" class="relative">
        <button
          type="button"
          class="w-full flex flex-row items-center justify-center gap-2 h-20 min-h-[5rem] px-2 rounded-lg border-2 font-semibold transition hover:-translate-y-0.5 hover:shadow-md"
          :class="
            otherSelected
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
              : 'bg-white text-gray-900 border-gray-200 hover:border-indigo-300'
          "
          :aria-expanded="otherOpen"
          aria-haspopup="listbox"
          aria-label="Other categories"
          @click="otherOpen = !otherOpen"
        >
          <span
            class="text-center leading-tight break-words text-[clamp(0.55rem,1.2vw+0.45rem,1.25rem)]"
          >
            {{ otherSelected ? selectedCategory : "Other" }}
          </span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="w-4 h-4 shrink-0 transition-transform duration-200"
            :class="[
              otherOpen || otherSelected ? 'rotate-90' : '',
              otherSelected ? 'text-white' : 'text-indigo-600',
            ]"
            aria-hidden="true"
          >
            <polyline points="9 6 15 12 9 18" />
          </svg>
        </button>
        <div
          v-show="otherOpen"
          class="absolute z-10 w-full mt-1 bg-white border-2 border-gray-200 rounded-lg shadow-lg max-h-72 overflow-y-auto"
          role="listbox"
        >
          <CategoryButton
            v-for="cat in otherCategories"
            :key="getCategoryLabel(cat)"
            role="option"
            variant="menu"
            :show-icon="false"
            :label="getCategoryLabel(cat)"
            :selected="selectedCategory === getCategoryLabel(cat)"
            @click="onSelect(cat)"
          />
        </div>
      </div>
    </div>

    <div class="md:hidden w-full relative">
      <button
        type="button"
        class="w-full flex items-center justify-center gap-2 px-4 py-3 text-base font-semibold border-2 rounded-lg transition"
        :class="
          accordionOpen
            ? 'bg-indigo-600 text-white border-indigo-600'
            : 'bg-white text-gray-800 border-indigo-600'
        "
        :aria-expanded="accordionOpen"
        aria-haspopup="listbox"
        aria-label="Select category"
        @click="accordionOpen = !accordionOpen"
      >
        <span class="text-center">{{ selectedCategory || mobilePlaceholder }}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="w-4 h-4 shrink-0 transition-transform duration-200"
          :class="[
            accordionOpen ? 'rotate-90' : '',
            accordionOpen ? 'text-white' : 'text-indigo-600',
          ]"
          aria-hidden="true"
        >
          <polyline points="9 6 15 12 9 18" />
        </svg>
      </button>
      <div v-show="accordionOpen" class="absolute z-10 w-full mt-1 bg-white border-2 border-gray-200 rounded-lg shadow-lg max-h-72 overflow-y-auto" role="listbox">
        <CategoryButton
          v-for="cat in orderedCategories"
          :key="getCategoryLabel(cat)"
          role="option"
          variant="menu"
          :show-icon="false"
          :label="getCategoryLabel(cat)"
          :selected="selectedCategory === getCategoryLabel(cat)"
          @click="onSelect(cat)"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import Categories from "../pages/categories.vue";

const CARD_CATEGORIES = ["Shirts", "Pants", "Jackets", "Dresses"];

type CategoryItem = string | { name: string };

const props = withDefaults(
  defineProps<{
    categories: CategoryItem[];
    selectedCategory: string;
    title?: string;
    ariaLabel?: string;
    mobilePlaceholder?: string;
  }>(),
  {
    title: "",
    ariaLabel: "Categories",
    mobilePlaceholder: "Select category",
  },
);

const emit = defineEmits<{
  (e: "select", category: string): void;
}>();

const accordionOpen = ref(false);
const otherOpen = ref(false);

function getCategoryLabel(category: CategoryItem) {
  return typeof category === "string" ? category : category.name;
}

const cardCategories = computed(() =>
  CARD_CATEGORIES.map((name) =>
    props.categories.find((c) => getCategoryLabel(c) === name),
  ).filter((c): c is CategoryItem => c !== undefined),
);

const otherCategories = computed(() => {
  const others = props.categories.filter(
    (c) => !CARD_CATEGORIES.includes(getCategoryLabel(c)),
  );
  const isLast = (c: CategoryItem) => getCategoryLabel(c) === "Other Items";
  return [...others.filter((c) => !isLast(c)), ...others.filter(isLast)];
});

const orderedCategories = computed(() => [
  ...cardCategories.value,
  ...otherCategories.value,
]);

const otherSelected = computed(() =>
  otherCategories.value.some(
    (c) => getCategoryLabel(c) === props.selectedCategory,
  ),
);

function onSelect(category: CategoryItem) {
  emit("select", getCategoryLabel(category));
  accordionOpen.value = false;
  otherOpen.value = false;
}
</script>