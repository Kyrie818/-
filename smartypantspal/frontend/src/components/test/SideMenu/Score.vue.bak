<template>
   
      <h1>Score: {{ totalScore }}</h1>
   
  </template>
  
  <script setup>
import { ref, onMounted, inject } from 'vue';
import { useRouter } from 'vue-router';
let totalScore = inject('totalScore');
// �ϥ� useRouter Composition API
const router = useRouter();

// �w?�@???��?�u `score`
// ��?�z�Q�n�l?���O????���A�ϥ� ref ?�w???������?
let score = defineModel("totalScoreForChoiceQuestions");
watchEffect(() => {
  if (score.value!== 0 ) {
    // console.log(score.value);
    }
});
// ��?�w?�ҫ�����N�O�n?�Y?�a��?����l��?
// �i�H�b?��E?�Z?��
onMounted(() => {
  // ��??�O?����??�Υ���???����l��?
  // ?���u??��?��?�U����??
  score.value =score.value; // �ܨҭȡA???���u�ݭn?��
});

// �p�G�ݭn�b�ҪO�~���ϥ� score�A���ݭn�S??�X�A�����b�ҪO���ϥΧY�i
  </script>
  
  <style>

  </style>
  