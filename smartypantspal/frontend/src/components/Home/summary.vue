<!-- src/components/Home/SummaryReport.vue -->
<template>
    <n-modal v-model:show="showSummaryReport" preset="card" title="總結報告" show-icon style="width: 600px; height: 400px;">
      <n-card>
        内容。
      </n-card>
    </n-modal>
  </template>
  
  <script setup>
  import { ref, defineProps, watch } from 'vue';
  
  const props = defineProps({
    show: Boolean
  });
  
  const showSummaryReport = ref(props.show);
  
  watch(() => props.show, (newVal) => {
    showSummaryReport.value = newVal;
  });
  </script>
  
  <style scoped>
  /* Add any specific styles for the modal here */
  </style>
  