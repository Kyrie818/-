<template>
  <n-flex class="body" vertical>
    <n-scrollbar style="flex: 1; overflow-y: auto;">
      <div class="fixed-button">
        <n-button size="tiny" strong secondary circle type="info" @click="message.info('紅色框為作答錯誤的選項，綠色框為正確選項',{ duration: 5e3})">
          <template #icon>
            <n-icon><InfoIcon/></n-icon>
          </template>
        </n-button>
      </div>
      <n-flex justify="space-around" size="large">
        <n-flex class="table" vertical justify="space-around" style="margin: 20px;">
          <QuestionCard v-for="(item, index) in items" :key="index" :item="item" :locked="true" v-model:QuestionObj="questionObj" v-model:AnswerObj="answer_value" v-model:StudentAnswer="StudentAnswer" v-model:items="items" v-model:gpt_judge="gpt_judge" />
          <div style="text-align: center;">-End of test-</div>
        </n-flex>
      </n-flex>
    </n-scrollbar>
  </n-flex>  
</template>

<script setup>
import { ref, computed,inject  } from 'vue'
import { InformationCircleOutline as InfoIcon } from "@vicons/ionicons5";
import { onMounted, onUnmounted } from 'vue';
import QuestionCard from '@/components/test/QuestionCard.vue'
import { NButton, useMessage } from 'naive-ui'
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';
import { 
  CheckStudentTableAPI, 
  GetQuestionAPI,
  GetAnswerAPI, 
  GetGPTjudgeAPI }  from'@/config/ApiRoutes';
const router = useRouter();
const route = useRoute();
const message = useMessage();
const questionObj = ref([]);
const answer_value=ref([]);
const StudentAnswer=ref([]);
const choice_question= ref([]);
const items = ref([]);
const gpt_judge = ref([]);
const totalScoreForChoiceQuestions = 100
const props = defineProps({
  NewPermissions: Object, // 或者 Object, String, Number等，根据实际情况决定
  totalScoreForChoiceQuestions: Number // 明确指定为Number类型
});
const class_option = defineModel("class_options")  
const type_option = defineModel("type_options")  
const validateAccess = async () => {  //驗證當前頁面路由參數與組件內資料是否匹配
const { id, class: className, sessionRange, score } = route.params;
let totalScore = inject('totalScore');
const idMatches = id === props.NewPermissions.name.value.toString();
if (!idMatches) {
    router.replace('/403');
  } else {
    try {
      const response = await axios.get(CheckStudentTableAPI, {
        params: {
          class_option: className,
          type_option: sessionRange,
          student: id
        },
        withCredentials: true,
      });

      if (response.data.length === 0) {
        router.replace({ name: '403' });
      } else {
        StudentAnswer.value = response.data;
        console.log(score);

        try {
          // 並行發送其他 API 請求
          const [questionResponse, answerResponse, gptJudgeResponse] = await Promise.all([
            axios.get(GetQuestionAPI, {
              params: {
                class_option: className,
                type_option: sessionRange,
              },
              withCredentials: true,
            }),
            axios.get(GetAnswerAPI, {
              params: {
                class_option: className,
                type_option: sessionRange,
              },
              withCredentials: true,
            }),
            axios.get(GetGPTjudgeAPI, {
              params: {
                class_option: className,
                type_option: sessionRange,
                student: id
              },
              withCredentials: true,
            })
          ]);

          questionObj.value = questionResponse.data;
          totalScore.value = score;

          answer_value.value = answerResponse.data;
          updateItems();

          gpt_judge.value = gptJudgeResponse.data;
          console.log(gpt_judge.value);
        } catch (innerError) {
          console.error('Error fetching additional data:', innerError);
          if (innerError.response && innerError.response.status === 403) {
            router.replace('/403');
          } else {
            message.error("處理過程發生錯誤:額外資料獲取失敗");
          }
        }
      }
    } catch (error) {
      console.error('Error fetching initial data:', error);
      message.error("處理過程發生錯誤:作答記錄獲取失敗");
      router.push({ name: 'history' });
    }
  }
};

    

validateAccess();



const emit = defineEmits(['update:totalScoreForChoiceQuestions']); // 定义事件以更新父组件的值
const childRef = ref(null)//控制Question card 的 record改變選項顏色

function transformData(questionObj) {//轉換資料格式丟給items
  if (!Array.isArray(questionObj)) {
    message.error("處理過程發生錯誤:資料格式異常");
    return [];
  }

  return questionObj.map((item, index) => {
    const degreeMap = { "容易": "easy", "中等": "median", "困难": "hard" };
    const typeMap = { "選擇題": "radio", "簡答題": "text" };
    let newItem = {
      original_id: item.question_id,
      id: index + 1, 
      question_title: item.content,
      degree: degreeMap[item.degree],
      question_type: typeMap[item.question_type],
    
    };
    
    if (item.question_type === "選擇題") {
      const parts = item.content.split(',');
      newItem.question_title = parts[0]; // 只取第一部分作为题目
      let options = parts.slice(1).map((option, idx) => {
        const [value, label] = option.trim().split('.'); // 使用trim()确保移除任何不必要的空格
        return { value: label, label }; // value设置为选项的内容本身
      });
      newItem.options = options;

      // 将选择题的 original_id 添加到 choice_question 中
      choice_question.value.push(item.question_id);
      
    }
    
    return newItem;
  });
}

function updateItems() {//用來發動transformData
  items.value = transformData(questionObj.value); // 使用 transformData 函数来转换数据
}

</script>

<style scoped>
.body{
  height: 95vh;
  display: flex; 
  flex-direction: column;
}
@media (max-width: 1380px) {
  .body{
    height: 93vh;
    display: flex; 
    flex-direction: column;
  }
}
/* 針對放大的情況 */
@media screen and (min-resolution: 2dppx) {

}
.fixed-button {
  position: absolute;
  z-index: 1000; /* 确保按钮在最上层 */
}
</style>