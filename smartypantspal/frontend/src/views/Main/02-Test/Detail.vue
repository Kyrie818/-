<template>
  <n-flex class="body">
    <n-scrollbar style="flex: 1; overflow-y: auto;">
      <n-flex justify="space-around" size="large">
        <n-flex class="table" vertical justify="space-around" style="margin: 20px;">
          <QuestionCard v-for="(item, index) in items" :key="index" :item="item" :locked="true" v-model:QuestionObj="questionObj" v-model:AnswerObj="answer_value" v-model:StudentAnswer="student_answer" />
          <div style="text-align: center;">-End of test-</div>
        </n-flex>
      </n-flex>
    </n-scrollbar>
  </n-flex>  
</template>

<script setup>
import { ref, computed  } from 'vue'
import { onMounted, onUnmounted } from 'vue';
import QuestionCard from '@/components/test/QuestionCard.vue'
import { NButton } from 'naive-ui'
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';
const router = useRouter();
const route = useRoute();
const questionObj = ref([]);
const answer_value=ref([]);
const student_answer=ref([]);
const childComponentRefs = ref({});
// console.log(QuestionObj.value)
const props = defineProps({
  NewPermissions: Object, // 或者 Object, String, Number等，根据实际情况决定
  totalScoreForChoiceQuestions: Number // 明确指定为Number类型
});
// const answer_value= ref('')
const class_option = defineModel("class_options")  
const type_option = defineModel("type_options")  
const validateAccess = () => {  //驗證當前頁面路由參數與組件內資料是否匹配
  const { id, class: className, sessionRange } = route.params;
  const idMatches = id === props.NewPermissions.name.value.toString();
  // const classMatches = className === class_option.value;
  // const sessionRangeMatches = sessionRange === type_option.value;
  
  if (!idMatches) {
    router.replace('/403');
  }else{
    // console.log(className)
    // console.log(sessionRange)
    // console.log("MATCH")
    axios.get('http://127.0.0.1/api/get_question', {
    params: {
      class_option: className,
      type_option: sessionRange,
    },
    
    withCredentials: true,
  })
  .then(response => {
    // console.log(response.data);
    questionObj.value = response.data;
    // console.log(questionObj.value);
  })
  .catch(error => {
    // console.error(error);
    // message.error("操作失败，请重试");
  });
  axios.get('http://127.0.0.1/api/get_answer', {
    params: {
    class_option: className,
    type_option: sessionRange,
  },
  withCredentials: true,
  })
    .then(response => {
      // console.log("!!!!!!!!!!!");
      // console.log("@@", response.data[2].authInfo.isboss);
      // console.log('response ', response.data,response)
      // console.log("1111AnswerObj.value:", answer_value.value)
      // console.log("AnswerObj:", answer_value)
      // console.log(response.data)
      answer_value.value = response.data
      
      // console.log(answer_value.value)

      // emit('login-success', response.data); //no use now
    })
    .catch(error => {
      // console.error(error);
      // message.error('something went wrong');
    });
    axios.get('http://127.0.0.1/api/check_student_table', {
      params: {
        class_option: className,
        type_option: sessionRange,
        student: id
      },
      withCredentials: true,
    })
    .then(response => {
      // console.log("!!!!!!!!!!!");
      // console.log("@@", response.data[2].authInfo.isboss);
      // console.log('response ', response.data,response)
      // console.log("1111AnswerObj.value:", answer_value.value)
      // console.log("AnswerObj:", answer_value)
      // console.log(response.data)
      
      student_answer.value = response.data
      // console.log(student_answer.value)

      // emit('login-success', response.data); //no use now
    })
    .catch(error => {
      // console.error(error);
      // message.error('something went wrong');
    });



  }
};
validateAccess();

var studentShortAnwser = []//學生回答的簡答題 要傳給後端的
// console.log(answer_value.value)
let totalScoreForChoiceQuestions =  defineModel("totalScoreForChoiceQuestions")
// console.log(totalScoreForChoiceQuestions.value)
const emit = defineEmits(['update:totalScoreForChoiceQuestions']); // 定义事件以更新父组件的值
const childRef = ref(null)//控制Question card 的 record改變選項顏色
const items = computed(() => transformData(questionObj.value)) 
function transformData(questionObj) {
  if (!Array.isArray(questionObj)) {
    // console.error('Expected an array');
    return [];
  }

  // const shuffledValue = questionObj.value;


  return questionObj.map((item, index) => {
    const degreeMap = { "容易": "easy", "中等": "median", "困难": "hard" };
    const typeMap = { "選擇題": "radio", "簡答題": "text" };
    let newItem = {
      original_id: item.question_id,
      id: index + 1, // ID可能不再反映原始数组的顺序，因为题目已被随机化
      question_title: item.content,
      degree: degreeMap[item.degree],
      question_type: typeMap[item.question_type],
      
    };
    
    if (item.question_type === "選擇題") {
      const parts = item.content.split(',');
      newItem.question_title = parts[0]; // 只取第一部分作为题目
      let options = item.content.split(',').slice(1).map((option, idx) => {
        const [value, label] = option.trim().split('.'); // 使用trim()确保移除任何不必要的空格
        return { value: label, label }; // value设置为选项的内容本身
      });
      newItem.options = options;
    }

    return newItem;
  });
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
</style>