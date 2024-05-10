<template>
  <n-card class="cards">
    <template #header>
      <span class="card_head">{{ item.id + ". " + item.question_title }}</span>
    </template>
    <!-- 判断题目类型是否为radio -->
    <n-radio-group v-if="item.question_type === 'radio'" v-model:value="item.selectedOption" :name="`radiobuttongroup${item.id}`" :disabled="locked">
      <n-grid :cols="2" style="gap: 10px;">
        <n-grid-item v-for="(option, i) in item.options" :key="i">
          <n-card class="card_body" :bordered="true" :style="getButtonStyle(option.value, item.original_id,item.selectedOption,student_answer)">
            <n-radio
              :value="option.value"
              :disabled="option.disabled"
              :label="option.label"
            />
          </n-card>
        </n-grid-item>
      </n-grid>
    </n-radio-group>
    <!-- 判断题目类型是否为text -->
    <n-input class="card_body" v-else-if="item.question_type === 'text'" v-model:value="item.value" type="textarea" :disabled="locked"/>
    <!-- 其他类型的题目可以再加入其他的v-else-if或v-else -->
    <template #footer>
      <span class="card_footer">Degree: {{ item.degree }}</span>
    </template>
  </n-card>
</template>


<script setup>
import { ref, watch } from 'vue'
import { NCard, NRadioGroup, NRadio, NGrid, NGridItem } from 'naive-ui'
import { onMounted } from 'vue';
import { defineExpose } from 'vue'
const emit = defineEmits();


const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  locked: {
    type: Boolean
  }
});
const item = defineModel("item")
const value= defineModel("QuestionObj")
// console.log(value.value)
const answer_value= defineModel("AnswerObj")
const student_answer = defineModel("StudentAnswer")//detail傳來的
function record(){
  // console.log(answer_value.value)
  // console.log(item.value)
 
 
}
const findAnswer = (questionId) => {
  const answerObj = answer_value.value.find(answer => answer.question_id === questionId);
  return answerObj ? answerObj.anwser : null; // 注意这里使用的是 anwser 而不是 answer
};
watch(answer_value, (newValue, oldValue) => {
  // 检查 newValue 是否非空,得到資料後開始批改
  
  if (newValue && newValue.length > 0) {
    record()
    
  }
}, {
  immediate: false, // 如果你希望在挂载时即使是空数组也触发，可以设置为 true
  deep: true // 对于对象或数组内部变化的侦听
});

const getButtonStyle = (optionValue, questionId, selectedOption,student_answer) => {
  // console.log(student_answer)
  let style = 'background-color: hsla(50, 0%, 70%, 0.15); border-width: 2px;';
  // console.log(`比对题目ID: ${questionId} 的答案，选项值: '${optionValue}', 用户选择: '${selectedOption}'`);
  
  const answer = answer_value.value.find(answer => answer.question_id === questionId);
  if (answer) {
    // console.log(`找到的答案: '${answer.anwser}'`);
    // 如果当前选项是正确的答案
    if (answer.anwser === optionValue) {
      // console.log('答案匹配，将外圈设置为绿色');
      return 'background-color: hsla(50, 0%, 70%, 0.15);border-color: #90ee90; border-width: 2px;'; // 绿色边框
    } 
    // 如果当前选项是用户选择的选项，但不是正确答案
    else if (selectedOption === optionValue && answer.anwser !== selectedOption) {
      // console.log('用户选择的答案不匹配，将外圈设置为红色');
      return 'background-color: hsla(50, 0%, 70%, 0.15);border-color: #ff6347; border-width: 2px;'; // 红色边框
    }
    else if (student_answer === optionValue && answer.anwser !== selectedOption) {
      // console.log('用户选择的答案不匹配，将外圈设置为红色');
      return 'background-color: hsla(50, 0%, 70%, 0.15);border-color: #ff6347; border-width: 2px;'; // 红色边框
    }
  } else {
    // console.log(`题目ID: ${questionId} 的答案未找到`);
  }

  //如果没有匹配或未选择，不应用特殊样式
  return style;
};

 
 
</script>

<style scoped>
.cards{
  width: 50dvw;
  background-color: hsla(50, 0%, 70%, 0.1); 
}

.card_head{
  font-size: 1.2rem;
}
.card_body{
  font-size: 1.2rem;
}
.card_footer{
  font-size: 1rem;
}
.n-radio :deep() .n-radio__label {
  font-size: 1.2rem; /* 修改 n-radio 標籤的字體大小 */
}
@media (max-width: 1380px) {
  .cards{
    width: 90dvw;
  }
  .card_head{
    font-size: 0.9rem;
  }
  .card_body{
    font-size: 0.9rem;
  }
  .n-radio :deep() .n-radio__label {
    font-size: 0.7rem; /* 改變媒體查詢中的 n-radio 標籤字體大小 */
  }
  .card_footer{
    font-size: 0.7rem;
  }
}
/* 針對放大的情況 */
@media screen and (min-resolution: 2dppx) {

}
</style>