<template>
   
      <h1>Score: {{ score }}</h1>
   
  </template>
  
  <script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';

// ㄏノ useRouter Composition API
const router = useRouter();

// ﹚????Α?誹 `score`
// 安?眤稱璶發?琌????だㄏノ ref ?﹚???Αだ?
let score = defineModel("totalScoreForChoiceQuestions");
watchEffect(() => {
  if (score.value!== 0 ) {
    console.log(score.value);
    }
});
// 安?﹚?家種琌璶?琘?よ?﹍だ?
// ?ン珽??︽
onMounted(() => {
  // 安??琌?隔パ??┪Ы???﹍だ?
  // ?誹??薄?蠢???
  score.value =score.value; // ボㄒ???誹惠璶?
});

// 狦惠璶家狾场ㄏノ scoreぃ惠璶疭??钡家狾いㄏノ
  </script>
  
  <style>

  </style>
  