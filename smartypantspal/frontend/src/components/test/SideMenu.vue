<template>
  <div style="padding:10px; flex-grow: 1;flex-direction: column; display: flex;"> 
    <n-flex vertical>
      <n-select class="side_content" v-model:value="class_options" :options="options1"  placeholder="Select Subject" />
      <n-select class="side_content" v-model:value="type_options" :options="options2"  placeholder="Select Session"/>
      <Button  ref="countdown_finished" @start-countdown="active = true" @stop-countdown="active = false" class="side_content" :class_option="class_options" :type_option="type_options" v-model:QuestionObj="QuestionObj"  v-model:AnswerObj="AnswerObj" :NewPermissions="props.NewPermissions"></Button>
      <Timer v-if="showTimer" @countdown-finished="handleCountdownFinished" :active="active" class="side_content" style="justify-content: center;"></Timer>
      <!-- <Score v-if="showScore" class="side_content" v-model:totalScoreForChoiceQuestions="totalScoreForChoiceQuestions" ></Score> -->
    </n-flex>
  </div>
  
</template>

<script setup>
import Button from '@/components/test/SideMenu/Button.vue'
import Timer from '@/components/test/SideMenu/Timer.vue'
import Score from '@/components/test/SideMenu/Score.vue'
import { h, computed , ref,onBeforeUnmount, onMounted } from "vue";
import { NIcon } from "naive-ui";
import { useRoute } from 'vue-router';
const route = useRoute();
const QuestionObj= defineModel("QuestionObj")
const totalScoreForChoiceQuestions = defineModel("totalScoreForChoiceQuestions")
const AnswerObj= defineModel("AnswerObj")
const class_options= defineModel("class_options")
const type_options= defineModel("type_options")
const active = ref(false);
const showTimer = computed(() => { return route.name === 'question';});
const value1 = ref()
const value2 = ref()
const props = defineProps(['NewPermissions']);
const options1= [
        {
          label: "Computer Vision",
          value: "CV",
         
        },
        {
          label: "Natural Language Processing",
          value: "NLP",
         
        }
       
      ]
const options2= [
        {
          label: "Week1",
          value: "session1",
         
        },
        {
          label: "Week2",
          value: "session2",
         
        }
       
      ]

const inverted = ref(false);
onMounted(() => {
  const storedvalue1 = localStorage.getItem('value1');
  const storedvalue2 = localStorage.getItem('value2');

  if (storedvalue1 !== null || storedvalue1 !== undefined) {
    value1.value = JSON.parse(storedvalue1);
  }
  if (storedvalue2 !== null || storedvalue2 !== undefined) {
    value2.value = JSON.parse(storedvalue2);
  }
});

onBeforeUnmount(() => {
  localStorage.setItem('value1', JSON.stringify(value1.value));
  localStorage.setItem('value2', JSON.stringify(value2.value));

});

const countdown_finished = ref(null);

const handleCountdownFinished = () => {
  if (countdown_finished.value) {
    countdown_finished.value.handleClick2(); // 调用 AnotherComponent 组件中的方法
  }
};
</script>
<style>
 /* 适用于side_content?的通用居中?式 */
.side_content {
  display: flex; /* 使用 Flexbox */
  justify-content: center; /* 水平居中 */
  width: 100%; /* ?元素?度充?其容器 */
  margin-bottom: 2.5rem;
}

</style>