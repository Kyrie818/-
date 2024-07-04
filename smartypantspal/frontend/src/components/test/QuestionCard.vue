<template>
  <n-card class="cards">
    <template #header>
      <span class="card_head">{{ item.id + ". " + item.question_title }}</span>
    </template>
    <!-- 判断题目类型是否为radio -->
    <n-radio-group v-if="item.question_type === 'radio'" v-model:value="item.selectedOption" :name="`radiobuttongroup${item.id}`" :disabled="locked">
      <n-grid :cols="2" style="gap: 10px;">
        <n-grid-item v-for="(option, i) in item.options" :key="i">
          <n-card class="card_body" :bordered="true" :style="getButtonStyle(option.value, item.original_id,item.selectedOption,choice_question_answer )">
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
    <n-input class="card_body" v-else-if="item.question_type === 'text'" v-model:value="item.value" type="textarea" :disabled="locked" :style="getTextareaStyle(textIndices[item.id])"/> <!-- 其他类型的题目可以再加入其他的v-else-if或v-else -->
    <template #footer>
      <div>
        <span class="card_footer">degree: {{ item.degree }}</span>
        <div v-if="isDetailRoute">
          <div v-if="item.question_type === 'radio'">
            <span>explain: {{ item.explain }}</span>
          </div>
          <div v-if="item.question_type === 'text'">
            <span>{{ item.explain }}</span>
          </div>
        </div>
      </div>
 

    </template>
    
  </n-card>
</template>


<script setup>
import { ref, watch } from 'vue'
import { NCard, NRadioGroup, NRadio, NGrid, NGridItem } from 'naive-ui'
import { onMounted } from 'vue';
import { defineExpose } from 'vue'
const emit = defineEmits();
const choice_question_answer = ref([]);//detail用
const choice_question = ref([]);//detail用
const text_question_answer = ref([]);//detail用
const text_question = ref([])//detail用
const items = defineModel("items")
const isDetailRoute = computed(() => route.path.includes('/detail'));
const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  locked: {
    type: Boolean
  }
});
const route = useRoute();
const item = defineModel("item")
const question = defineModel("QuestionObj")
const answer_value= defineModel("AnswerObj")
const StudentAnswer = defineModel("StudentAnswer")//detail傳來的
const gpt_judge =  defineModel("gpt_judge")//detail傳來的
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

const getButtonStyle = (optionValue, questionId, selectedOption, choice_question_answer,value) => {//用來判斷正確答案顯示綠框,學生選錯的顯示紅框
 
  console.log(gpt_results.value)
  let style = 'background-color: hsla(50, 0%, 70%, 0.15); border-width: 2px;';
  const answer = answer_value.value.find(answer => answer.question_id === questionId);
  
  if (answer&&route.path.includes('/detail')) {
    // 如果当前选项是正确的答案
    if (answer.anwser === optionValue) {
      return 'background-color: hsla(50, 0%, 70%, 0.15);border-color: #90ee90; border-width: 2px;'; // 绿色边框
    } 
    // 如果当前选项是用户选择的选项，但不是正确答案
    else if (selectedOption === optionValue && answer.anwser !== selectedOption) {
      return 'background-color: hsla(50, 0%, 70%, 0.15);border-color: #ff6347; border-width: 2px;'; // 红色边框
    }
    // 检查 choice_question_answers 数组中是否包含当前 optionValue 且不是正确答案
    else if (choice_question_answer.includes(optionValue) && answer.anwser !== optionValue) {
      return 'background-color: hsla(50, 0%, 70%, 0.15);border-color: #ff6347; border-width: 2px;'; // 红色边框
    }
  }
  
  // 如果没有匹配或未选择，不应用特殊样式
  return style;
};

const textIndices = computed(() => {
  let indices = [];
  if (route.fullPath.includes('detail')){
  let count = 0;
  for (let item of items.value) {
    if (item.question_type === 'text') {
      indices[item.id] = count++;
    }
  }
  }
  return indices;
  
});

const getTextareaStyle = (index) => {
  if (route.path.includes('/detail')){
  if (gpt_results.value && index < gpt_results.value.length) {
    const result = gpt_results.value[index];
    console.log(result);

    if (result === "正確") {
      return { 'border-color': '#90ee90', 'border-width': '2px', 'border-style': 'solid' };
    } else if (result === "錯誤") {
      return { 'border-color': '#ff6347', 'border-width': '2px', 'border-style': 'solid' };
    }
  }
  }
  // 如果结果不存在或没有答案状态，则返回默认样式
  return ;
  
};





function assignAnswersToItems(items, choice_question_answers) {

  console.log(choice_question.value)

  let answerIndex = 0;
  // 遍歷 items.value 數組，並賦予每個 item 的 selectedOption 屬性對應的答案
  items.value.forEach((item) => {
    if (item.question_type === 'radio' && answerIndex < choice_question_answers.value.length) {
      item.selectedOption = choice_question_answers.value[answerIndex];  // 为文本类型问题赋值对应的答案
      console.log('Assigned:', item.selectedOption, 'to text question ID:', item.id);
      answerIndex++;  // 移动到下一个答案
    }
  });
}



function extractQuestionIds() {//Detail用 記住選擇題的題號
  // 筛选选择题并提取题号
  choice_question.value = question.value
    .filter(q => q.question_type === '選擇題')
    .map(q => q.question_id);

  // 筛选简答题并提取题号
  text_question.value = question.value
    .filter(q => q.question_type === '簡答題')
    .map(q => q.question_id);
}

function extractChoiceQuestionAnswers() {//Detail用 把選擇題和簡答題答案放進到各自的陣列
  // 分割 question_id_csv 和 student_answer 为数组
  const questionIds = StudentAnswer.value[0].question_id_csv.split(', ').map(Number);
  const answers = StudentAnswer.value[0].student_anwser.split(', ');


  // 遍历所有题号，查看它们是否是选择题或简答题，并存储相应的答案
  questionIds.forEach((id, index) => {
    if (index < answers.length) {
      if (choice_question.value.includes(id)) {
        // 是选择题，存储选择题答案
        choice_question_answer.value.push(answers[index]);
        
      } else if (text_question.value.includes(id)) {
        // 是简答题，存储简答题答案
        text_question_answer.value.push(answers[index]);
      }
    }
    
  });
  
}

function updateTextAnswers(items, text_question_answer) {//Detail用 把學生簡答題紀錄塞到textarea做顯示
  let answerIndex = 0;  // 用于追踪当前答案的索引
  items.value.forEach(item => {
    if (item.question_type === 'text') {
      if (answerIndex < text_question_answer.value.length) {
        item.value = text_question_answer.value[answerIndex];  // 将答案赋值给item.value
        answerIndex++;  // 移动到下一个答案
      } else {
        // 如果没有更多的答案可用，可选择赋空字符串或保持原值
        item.value = '';  // 或者可以不改变它，根据需要选择
      }
    }
  });
}


onMounted(() => {
      // 检查路由是否包含 'detail' 并调用函数
      if (route.fullPath.includes('detail')) {
        extractQuestionIds();
        extractChoiceQuestionAnswers();
        updateTextAnswers(items, text_question_answer);
        assignAnswersToItems(items, choice_question_answer)
      }
    });

const choice_explains = computed(() => {//detail用 把選擇題解釋塞到choice_explains
  // 在控制台输出当前 answer_value 的值以便调试

  // 检查当前路由是否为 '/detail'
  if (route.path.includes('/detail')) {
    return answer_value.value
      .filter(answer => choice_question.value.includes(answer.question_id))
      .map(answer => answer.explain || 'No explanation');
  } else {
    return [];
  }
});


const gpt_explains = computed(() => {//detail用 把簡答題解釋塞到gpt_explains
  // 检查当前路由是否为 '/detail'
  if (route.path.includes('/detail')) {
    return gpt_judge.value.flatMap(gpt_judge =>
      gpt_judge.anwser_explain ? gpt_judge.anwser_explain.split(',') : ['No gpt explanation']
    );
  } else {
    return []; // 如果不在 '/detail' 路径，则返回空数组或其他默认值
  }
});

const gpt_results = computed(() => {//detail用 把簡答題解釋塞到gpt_explains
  // 检查当前路由是否为 '/detail'
  if (route.path.includes('/detail')) {
    return gpt_judge.value.flatMap(gpt_judge =>
      gpt_judge.gpt_response ? gpt_judge.gpt_response.split(',') : ['No gpt results']
    );
  } else {
    return []; // 如果不在 '/detail' 路径，则返回空数组或其他默认值
  }
});

watch(gpt_explains, (newVal, oldVal) => {
  // 可以在这里添加额外的条件判断
  updateTextExplanations();
  updateRadioExplanations()
});
const updateTextExplanations = () => {//將gpt_explains塞到item.explain
  if (!items.value || !gpt_explains.value) return;

  let explainIndex = 0;  // 用来追踪 gpt_explains.value 中当前的索引
  items.value.forEach((item) => {
    if (item.question_type === 'text') {
      if (explainIndex < gpt_explains.value.length) {
        item.explain = gpt_explains.value[explainIndex];
        explainIndex++;  // 更新索引以便于下一个 'text' 类型的 item 赋值
      }
    }
  });
};
const updateRadioExplanations = () => {//將choice_explains塞到選擇題的item.explain
  if (!items.value || !choice_explains.value) return;

  let explainIndex = 0;  // 用来追踪 choice_explains.value 中当前的索引
  items.value.forEach((item) => {
    if (item.question_type === 'radio') {
      if (explainIndex < choice_explains.value.length) {
        item.explain = choice_explains.value[explainIndex];
        explainIndex++;  // 更新索引以便于下一个 'text' 类型的 item 赋值
      }
    }
  });
};

</script>

<style scoped>
.cards{
  width: 50dvw;
  background-color: hsla(194, 100%, 75%, 0.1); 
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