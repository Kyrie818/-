<template>
  <n-flex style="height: 95vh; display: flex; flex-direction: column; align-items: center; justify-content: center;">
    <n-flex style="width: 100%; height: 100%; overflow-y: auto; display: flex; flex-direction: column; align-items: center; justify-content: center;">
      <n-flex style="width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center;">
        <div style="padding: 20px;">
          <QuestionCard
            v-if="currentIndex < items.length"
            :item="items[currentIndex]"
            :locked="inputsLocked"
            v-model:QuestionObj="QuestionObj"
            v-model:AnswerObj="answer_value"
            :key="currentIndex"
          />
        </div>
        <div style="display: flex; flex-direction: row; gap: 10px; margin-top: 10px;">
          <n-button @click="handleClick" :disabled="lock_commit_answer" >作答完畢</n-button>              
          <n-button @click="nextQuestion" :disabled="currentIndex >= items.length-1 || nextLocked">下一題</n-button>
        </div>
        <div style="margin-top: 10vh;">
          <n-progress
            type="line"
            :percentage="progressPercentage"
            :show-indicator="false"
            processing
            style="width: 50vh;"
          />
          <div style="text-align: center; margin-top: 10px;">
            {{ displayProgress }}
          </div>
        </div>
      </n-flex>
    </n-flex>
  </n-flex>
</template>

<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { onMounted } from 'vue';
import QuestionCard from '@/components/test/QuestionCard.vue'
import { useMessage } from 'naive-ui'
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';
import {
    UploadGPTresAPI,
    UploadstdTableAPI,
    GetAnswerAPI,
    UploadPracticeTable
  } from'@/config/ApiRoutes';
const router = useRouter();
const route = useRoute();
const inputsLocked = ref(false); // 交卷後鎖定
const nextLocked = ref(true)
const QuestionObj= defineModel("QuestionObj")
const props = defineProps({
  NewPermissions: Object, // 或者 Object, String, Number等，根据实际情况决定
  totalScoreForChoiceQuestions: Number // 明确指定为Number类型
});
const answer_value= defineModel("AnswerObj")
const class_option = defineModel("class_options")  
const type_option = defineModel("type_options")  
const message = useMessage();
const lock_commit_answer = ref(false)
const endLock = ref(true);
var studentShortAnwser = []//學生回答的簡答題 要傳給後端的
var student_answer = [];
var question_ID = [];
const currentIndex = ref(0); // 当前显示的问题索引
const progressPercentage = computed(() => {
  return ((currentIndex.value + 1) / items.value.length) * 100;
});

const displayProgress = computed(() => {
  return `${currentIndex.value + 1} / ${items.value.length}`;
});
let have_text_question = false

const items = computed(() => transformData(QuestionObj.value)) 
// const validateAccess = () => {  //驗證當前頁面路由參數與組件內資料是否匹配
//   const { id, class: className, sessionRange } = route.params;
//   const idMatches = id === props.NewPermissions.name.value.toString();
//   const classMatches = className === class_option.value;
//   const sessionRangeMatches = sessionRange === type_option.value;
//   if (!idMatches || !classMatches || !sessionRangeMatches) {
//     router.replace('/403');
//   }else{
//     // message.info("作答開始，任何重載入、切分頁皆不允許，試試就逝世(◔౪◔)")
//   }
// };
// validateAccess();

function shuffleArray(array) {
  const arrayCopy = [...array]; // 创建原数组的副本
  for (let i = arrayCopy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arrayCopy[i], arrayCopy[j]] = [arrayCopy[j], arrayCopy[i]]; // 交换副本中的元素
  }
  return arrayCopy; // 返回随机化后的副本
}

function transformData(QuestionObj) {
  if (!Array.isArray(QuestionObj)) {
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
    } else if (item.question_type === "簡答題") {
      have_text_question = true;
    }

    return newItem;
  });
}

let startTime = new Date();
const handleClick = async () => {
  let practiceDate = new Date();
  let endTime = new Date();
  let practiceTime = parseInt(endTime - startTime) / 1000; 
  let questionId = logUserInputs();
  axios.get(GetAnswerAPI, {
    params: {
      class_option: class_option.value,
      range_array: type_option.value,
      questionId : questionId 
    },
    withCredentials: true,
  }).then(response => {
    nextLocked.value = !nextLocked.value;
    let studentId = props.NewPermissions.name.value;
    console.log(response.data[0]);
    let value = response.data[0];
    console.log()
    axios.post(UploadPracticeTable, {
      params: {
        class_option: class_option.value,
        session_range: value.value,
        question_id: questionId, 
        studentId: studentId,
        student_answer: student_answer[currentIndex.value],
        answer_time: practiceTime,
        answer_date: formatDateTime(practiceDate)
      },
      withCredentials: true
    }).then((response) => {
      if(currentIndex == items.length-1){
        endLock.value = false;
      }
      console.log(response);
    }).catch(error => {
      console.log(error);
    })
  }).catch(error => {
    console.log(error)
    message.error("處理過程發生錯誤:答案資訊獲取失敗");
  });
};

const logUserInputs = () => {
  lock_commit_answer.value = true
  if (items.value.length === 0) return;

  // 获取当前索引的 item
  const currentItem = items.value[currentIndex.value];

  // 存储当前索引的 original_id
  question_ID.push(currentItem.original_id);

  if (currentItem.question_type === 'radio') {
    const selectedOption = currentItem.options.find(option => option.value === currentItem.selectedOption);
    // 将选择的选项添加到 student_answer 数组中
    student_answer.push(selectedOption ? selectedOption.value : 'None selected');
    console.log(student_answer);
  } else if (currentItem.question_type === 'text') {
    // 将文本输入添加到 student_answer 数组中
    studentShortAnwser.push(currentItem.value ? currentItem.value : 'Unfilled');
    student_answer.push(currentItem.value ? currentItem.value : 'Unfilled');
    console.log(student_answer);
  }

  // 输出 question_ID 和 student_answer 数组
  console.log(question_ID, student_answer);
  return currentItem.original_id;
};



function ExtractAnswer() {
  
  // 提取每个问题对象的 question_id 和 answer 属性
  const answers = answer_value.value.map(question => {
    return { question_id: question.question_id,question_type:question.question_type, answer: question.anwser }; // 注意這裡是 anwser，和資料庫的名稱相同
  });

  // 在控制台中查看提取的值
  return answers
}
const uploadshortData = async (short_question_array) => {
  try {
    let user_name = props.NewPermissions.name.value
    await axios({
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
    // 这里处理响应，比如更新UI或状态
  } catch (error) {
    message.error("處理過程發生錯誤:上傳簡答題回答時失敗");
    // 处理错误，比如显示错误消息
    // 注意：axios中捕获的错误对象不同，可能需要根据error.response或error.request等来获取具体信息
  }
}
const correctAnswers = () => {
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
    // 检查是否选择了正确的答案
    if (correctAnswer && question.selectedOption && correctAnswer.answer === userAnswerValue) {
      correctCount++; // 如果用户选择的是正确答案
    }
  });
    //計算簡答題正確的題數
  // 將簡答題答案紀錄加入資料庫
  let short_question_array = [] //簡答題的題目
  const choiceQuestionsText = items.value.filter(item => item.question_type === 'text'); // 过滤出所有的选择题
  const shortQuestionLength = choiceQuestionsText.length
  for (let i = 0; i < shortQuestionLength; i++) {
    short_question_array.push(choiceQuestionsText[i]['question_title'])
  }
  if(have_text_question===true){
    uploadshortData(short_question_array)
  }
  router.push({ name: 'history' });
  //计算选择题的得分
  totalScoreForChoiceQuestions = (correctCount  / choiceQuestions.length) * choiceQuestionsContribution;
  totalScoreForChoiceQuestions = totalScoreForChoiceQuestions.toFixed(2)//只顯示小數點後第二位
};


const uploadstudentanswer = () => {
 try {
    console.log(props);
    let user_name = props.NewPermissions.name.value;
    console.log(user_name);
    let total_score = have_text_question ? null : totalScoreForChoiceQuestions;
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
        total_score: total_score
      },
      withCredentials: true, // 使请求支持跨域 cookies
    });
    // 这里处理响应，比如更新UI或状态
  } catch (error) {
    message.error("處理過程發生錯誤:上傳選擇題失敗");
    console.error(error)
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
  if (newValue && newValue.length > 0) {
    logUserInputs();
    correctAnswers();
    uploadstudentanswer();
    emit('update:totalScoreForChoiceQuestions', totalScoreForChoiceQuestions);
  }
}, {
  immediate: false, // 如果你希望在挂载时即使是空数组也触发，可以设置为 true
  deep: true // 对于对象或数组内部变化的侦听
});

// 禁用复制和粘贴的函数
function disableCopyPaste(event) {
  event.preventDefault();
  message.warning("禁止使用複製貼上");
}

onMounted(() => {
  // 在组件挂载后添加事件监听器
  document.addEventListener('copy', disableCopyPaste);
  document.addEventListener('paste', disableCopyPaste);
});

onBeforeUnmount(() => {
  // 在组件卸载前移除事件监听器
  document.removeEventListener('copy', disableCopyPaste);
  document.removeEventListener('paste', disableCopyPaste);
});

const nextQuestion = () => {
  startTime = new Date();
  if (currentIndex.value < items.value.length) {
    currentIndex.value += 1;
    lock_commit_answer.value = false;
    nextLocked.value = true;
  }
};

</script>

<style>

@media (max-width: 1380px) {

}
/* 針對放大的情況 */
@media screen and (min-resolution: 2dppx) {

}
</style>