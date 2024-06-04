<template @contextmenu.prevent>
  <n-flex style="height: 95vh; display: flex; flex-direction: column;">
    <n-scrollbar style="flex: 1; overflow-y: auto;">
      <n-flex justify="space-around" size="large">
        <n-flex class="table" vertical justify="space-around" style="margin: 20px;">
          <QuestionCard v-for="(item, index) in items" :key="index" :item="item" :locked="inputsLocked" v-model:QuestionObj="QuestionObj" v-model:AnswerObj="answer_value"  />
          <div style="text-align: center;">-End of test-</div>
        </n-flex>
      </n-flex>
    </n-scrollbar>
  </n-flex>  
</template>
<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { onMounted, onUnmounted } from 'vue';
import QuestionCard from '@/components/test/QuestionCard.vue'
import { NButton, useMessage } from 'naive-ui'
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';
import {
    UploadGPTresAPI,
    UploadstdTableAPI
  } from'@/config/ApiRoutes';
const router = useRouter();
const route = useRoute();
const inputsLocked = ref(false); // 交卷後鎖定
const QuestionObj= defineModel("QuestionObj")
const childComponentRefs = ref({});
const timeData = inject('timeData');
// console.log(QuestionObj.value)
const props = defineProps({
  NewPermissions: Object, // 或者 Object, String, Number等，根据实际情况决定
  totalScoreForChoiceQuestions: Number // 明确指定为Number类型
});
const answer_value= defineModel("AnswerObj")
const class_option = defineModel("class_options")  
const type_option = defineModel("type_options")  
const message = useMessage();
var studentShortAnwser = []//學生回答的簡答題 要傳給後端的
var student_answer = [];
var question_ID = [];
// console.log(answer_value.value)
let totalScoreForChoiceQuestions =  defineModel("totalScoreForChoiceQuestions")
// console.log(totalScoreForChoiceQuestions.value)
const emit = defineEmits(['update:totalScoreForChoiceQuestions']); // 定义事件以更新父组件的值
const childRef = ref(null)//控制Question card 的 record改變選項顏色
const items = computed(() => transformData(QuestionObj.value)) 
const validateAccess = () => {  //驗證當前頁面路由參數與組件內資料是否匹配
  const { id, class: className, sessionRange } = route.params;
  const idMatches = id === props.NewPermissions.name.value.toString();
  const classMatches = className === class_option.value;
  const sessionRangeMatches = sessionRange === type_option.value;
  if (!idMatches || !classMatches || !sessionRangeMatches) {
    // console.log({
    //   id: id,
    //   name: props.NewPermissions.name.value,
    //   className: className,
    //   class_option: class_option.value,
    //   sessionRange: sessionRange,
    //   type_option: type_option.value,
    // })
    router.replace('/403');
  }else{
    message.info("作答開始，任何重載入、切分頁皆不允許，試試就逝世(◔౪◔)")
  }
};
validateAccess();

function shuffleArray(array) {
  const arrayCopy = [...array]; // 创建原数组的副本
  for (let i = arrayCopy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arrayCopy[i], arrayCopy[j]] = [arrayCopy[j], arrayCopy[i]]; // 交换副本中的元素
  }
  // console.log(arrayCopy)
  return arrayCopy; // 返回随机化后的副本
}

function transformData(QuestionObj) {
  if (!Array.isArray(QuestionObj)) {
    // console.error('Expected an array');
    return [];
  }

  // 使用shuffleArray的返回值，而不是原地修改QuestionObj数组
  const shuffledValue = shuffleArray(QuestionObj);

  return shuffledValue.map((item, index) => {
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

      // 在设置选项之前随机化选项的顺序
      options = shuffleArray(options);
      newItem.options = options;
    }

    return newItem;
  });
}
const logUserInputs = () => {

  // console.log('----User inputs----');
  // Sort items based on original_id before processing
  items.value.sort((a, b) => a.original_id - b.original_id).forEach((item) => {
    // Store the original_id in question_ID array
    question_ID.push(item.original_id);
    
    // console.log(`Question ${item.id} (${item.question_type}):`);
    // console.log(`Original id ${item.original_id} `);
    if (item.question_type === 'radio') {
      const selectedOption = item.options.find(option => option.value === item.selectedOption);
      // console.log(selectedOption ? "Label: "+selectedOption.label+"\nValue: "+selectedOption.value : 'None selected');
      // Add the selected option to the student_answer array
      student_answer.push(selectedOption ? selectedOption.value : 'None selected');
    } else if (item.question_type === 'text') {
      // console.log(item.value ? "Text input: "+item.value : 'Unfilled');
      // Add the text input to the student_answer array
      studentShortAnwser.push(item.value ? item.value : 'Unfilled')
      student_answer.push(item.value ? item.value : 'Unfilled');
    }
  });
  // Log the question_ID and student_answer arrays
  // console.log('Question IDs:', question_ID);
  console.log('Student Answers:', student_answer);
};


function ExtractAnswer() {
  
  // 提取每个问题对象的 question_id 和 answer 属性
  const answers = answer_value.value.map(question => {
    return { question_id: question.question_id,question_type:question.question_type, answer: question.anwser }; // 注意這裡是 anwser，和資料庫的名稱相同
  });

  // 在控制台中查看提取的值
  // console.log(answers);
  return answers
}
const uploadshortData = async (short_question_array) => {
  console.log(studentShortAnwser)
  try {
    let user_name = props.NewPermissions.name.value
    // console.log("user_name:", user_name)
    // console.log("class.value:", class_option.value)
    // console.log("session.value:", type_option.value)
    // console.log("student.value:", user_name)
    // console.log("short_question_arr:", short_question_array)
    // console.log("short_anwser_request_array:", studentShortAnwser)
    const response = await axios({
      method: 'post',
      url: UploadGPTresAPI,
      data: {
        class: class_option.value,
        session: type_option.value,
        student: user_name,
        short_question_arr: short_question_array,
        short_anwser_request_array: studentShortAnwser,
      },
      withCredentials: true, // 使请求支持跨域 cookies
    });

    // console.log(response.data); // 注意：axios将响应数据放在data属性中
    const firstLine = response.data.split('\n')[0];
    return firstLine
    // 这里处理响应，比如更新UI或状态
  } catch (error) {
    console.log("error", error);
    // 处理错误，比如显示错误消息
    // 注意：axios中捕获的错误对象不同，可能需要根据error.response或error.request等来获取具体信息
  }
}
const correctAnswers = () => {
  
  // console.log(items.value);
  inputsLocked.value = !inputsLocked.value;
  
  let correctCount = 0; // 正确选择题答案计数
  const totalQuestions = items.value.length; // 总题目数量
  const choiceQuestions = items.value.filter(item => item.question_type === 'radio'); // 过滤出所有的选择题
  const correctAnswers =  ExtractAnswer(); // 获取正确答案

  // 根据选择题在所有题目中的比例来计算其对总分的贡献
  // 假设总分为100分
  const choiceQuestionsContribution = (choiceQuestions.length / totalQuestions) * 100;

  choiceQuestions.forEach((question) => {
    // 使用原始 ID 查找对应的正确答案
    const correctAnswer = correctAnswers.find(ans => ans.question_id === question.original_id);
    

    // 假设用户的选择存储在某个属性中，例如 question.selectedOption
    const userAnswerValue = question.options.find(option => option.value === question.selectedOption)?.label || 'None selected';
    // console.log(`Question ID: ${question.original_id}:`);
    // console.log(`Correct Answer: ${correctAnswer ? correctAnswer.answer : 'Answer not found'}`);
    // console.log(`Selected Value: ${userAnswerValue}`);
    // 检查是否选择了正确的答案
    if (correctAnswer && question.selectedOption && correctAnswer.answer === userAnswerValue) {
      correctCount++; // 如果用户选择的是正确答案
    }
  });
    //計算簡答題正確的題數
  // 將簡答題答案紀錄加入資料庫
  let short_question_array = [] //簡答題的題目
  const choiceQuestionsText = items.value.filter(item => item.question_type === 'text'); // 过滤出所有的选择题
  // console.log(totalQuestions, choiceQuestionsText, '@@@@@@@',studentShortAnwser)
  const shortQuestionLength = choiceQuestionsText.length
  for (let i = 0; i < shortQuestionLength; i++) {
    // console.log(choiceQuestionsText[i]['question_title'])
    short_question_array.push(choiceQuestionsText[i]['question_title'])
  }
  uploadshortData(short_question_array)
  router.push({ name: 'history' });
  // let split_string = correctShortAnwserCount.split(',')
  // // 使用 filter 方法来筛选出数组中值为 "正確" 的元素，然后获取这个数组的长度
  // let correct_count_short_anwser = split_string.filter(item => item === '正確').length;
  // console.log(correct_count_short_anwser); // 这将输出 "正確" 出现的次数
  //计算选择题的得分
  totalScoreForChoiceQuestions = (correctCount  / choiceQuestions.length) * choiceQuestionsContribution;
  // console.log(`Total score for choice questions: ${totalScoreForChoiceQuestions.toFixed(2)} (Correct answers: ${correctCount} out of ${choiceQuestions.length} choice questions)`);
  totalScoreForChoiceQuestions = totalScoreForChoiceQuestions.toFixed(2)//只顯示小數點後第二位
};


const uploadstudentanswer = () => {
 try {
    let user_name = props.NewPermissions.name.value
    // console.log("###########################")
    // console.log("user_name:", user_name)
    // console.log("class.value:", class_option.value)
    // console.log("session.value:", type_option.value)
    // console.log("student.value:", user_name)
    // console.log("student_answer:", student_answer)
    // console.log("question_ID:", question_ID)
    axios({
      method: 'post',
      url: UploadstdTableAPI,
      data: {
        class: class_option.value,
        session: type_option.value,
        degree : 0,
        student: user_name,
        student_anwser: student_answer,
        score: totalScoreForChoiceQuestions,
        question_id:question_ID,
        date: formatDateTime(new Date()),
      },
      withCredentials: true, // 使请求支持跨域 cookies
    });

    // console.log(response.data); // 注意：axios将响应数据放在data属性中
    const firstLine = response.data.split('\n')[0];
    return firstLine
    // 这里处理响应，比如更新UI或状态
  } catch (error) {
    console.log("error", error);
    // 处理错误，比如显示错误消息
    // 注意：axios中捕获的错误对象不同，可能需要根据error.response或error.request等来获取具体信息
  }
};

function formatDateTime(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = (`0${d.getMonth() + 1}`).slice(-2);
  const day = (`0${d.getDate()}`).slice(-2);
  const hour = (`0${d.getHours()}`).slice(-2);
  const minute = (`0${d.getMinutes()}`).slice(-2);
  const second = (`0${d.getSeconds()}`).slice(-2);
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}


watch(answer_value, (newValue, oldValue) => {
  // 检查 newValue 是否非空,得到資料後開始批改
  console.log(answer_value.value)
  
  if (newValue && newValue.length > 0) {
    logUserInputs();
    correctAnswers();
    uploadstudentanswer();
    // totalScoreForChoiceQuestions=totalScoreForChoiceQuestions.toFixed(2)//只顯示小數點後第二位
    emit('update:totalScoreForChoiceQuestions', totalScoreForChoiceQuestions);
    console.log(totalScoreForChoiceQuestions)
  }
}, {
  immediate: false, // 如果你希望在挂载时即使是空数组也触发，可以设置为 true
  deep: true // 对于对象或数组内部变化的侦听
});

// 禁用复制和粘贴的函数
function disableCopyPaste(event) {
  event.preventDefault();
  // alert('Copying and pasting is disabled on this website.');
}

onMounted(() => {
  console.log('Component mounted, adding event listeners.');
  // 在组件挂载后添加事件监听器
  document.addEventListener('copy', disableCopyPaste);
  document.addEventListener('paste', disableCopyPaste);
});

onBeforeUnmount(() => {
  console.log('Component before unmount, removing event listeners.');
  // 在组件卸载前移除事件监听器
  document.removeEventListener('copy', disableCopyPaste);
  document.removeEventListener('paste', disableCopyPaste);
});
</script>

<style>

@media (max-width: 1380px) {

}
/* 針對放大的情況 */
@media screen and (min-resolution: 2dppx) {

}
</style>