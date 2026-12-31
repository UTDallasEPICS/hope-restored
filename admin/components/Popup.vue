<template>
    <div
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
            {{ category }} has been {{ update? "updated successfully": "removed successfully" }}.
          </p>
          <div class="mt-4 flex justify-end gap-2">
            <button
              type="button"
              class="px-4 py-2 rounded-md bg-green-600 text-white font-semibold hover:bg-green-700"
              @click="close"
            >
              Ok
            </button>
          </div>
        </div>
      </div>
</template>

<script setup lang="ts">

    const props = defineProps<{
        category:string
        update:boolean
        close: ()=>void
    }>()

</script>