<template >
  <div class="Main" >
    <n-space vertical  >
    <!-- <n-space><n-switch v-model:value="inverted" />inverted</n-space> -->
    <n-layout has-sider>
      <n-layout-sider
        bordered
        collapse-mode="transform"
        :collapsed-width="0"
        :width="240"
        show-trigger
        class="Content"
      >
          <SideMenu  v-model:QuestionObj="QuestionObj" v-model:AnswerObj="AnswerObj" v-model:totalScoreForChoiceQuestions="totalScoreForChoiceQuestions" v-model:class_options="class_options" v-model:type_options="type_options" :NewPermissions="props.NewPermissions"></SideMenu>
      </n-layout-sider>
      <n-layout class="Content">
        <n-scrollbar>
            <RouterView :NewPermissions="props.NewPermissions" v-model:QuestionObj="QuestionObj" v-model:AnswerObj="AnswerObj" v-model:class_options="class_options" v-model:type_options="type_options" @update:totalScoreForChoiceQuestions="handleScoreUpdate"></RouterView>
        </n-scrollbar>
      </n-layout>
    </n-layout>
  </n-space>
  </div>  
</template>

<script setup>
import SideMenu from '@/components/test/SideMenu.vue';
import { ref, onBeforeUnmount, onMounted } from 'vue';
 

const QuestionObj= ref([])
const AnswerObj= ref([])
const class_options= ref()
const type_options= ref()
let totalScoreForChoiceQuestions = ref('')
const handleScoreUpdate = (newScore) => {
  totalScoreForChoiceQuestions.value = newScore;
};
const props = defineProps(['NewPermissions']);
// console.log(props.NewPermissions)

onMounted(() => {
  // const storedQuestionObj = localStorage.getItem('QuestionObj');
  // if (storedQuestionObj !== null || storedQuestionObj !== undefined) {
  //   QuestionObj.value = JSON.parse(storedQuestionObj);
  // }
  // //跳窗偵測
});

onBeforeUnmount(() => {
  localStorage.setItem('QuestionObj', JSON.stringify(QuestionObj.value));
});
</script>

<style scoped>

</style>

