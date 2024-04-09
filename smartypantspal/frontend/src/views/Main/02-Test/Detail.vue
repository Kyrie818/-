<template>
    <div class="Main">
      <h1>DETAL</h1>
    </div>  
  </template>
  
  <script setup>
  import { useRoute } from 'vue-router';
  import QuestionCard from '@/components/test/QuestionCard.vue'
  const route = useRoute();
  const classParam = route.query.class;
  console.log(classParam );
  const sessionRangeParam = route.query.sessionRange;
  console.log(sessionRangeParam);



  </script>
  
  <style scoped>
 
  </style>
  