<template>
 <n-button-group size="small">
      <n-button :disabled="!canClickButton1" type="default" @click="handleClick1()">
        <template #icon>
          <n-icon><log-in-icon /></n-icon>
        </template>
        出題
      </n-button>
      <n-button :disabled="!canClickButton2" type="default" @click="handleClick2()" >
        <template #icon>
          <n-icon><log-in-icon /></n-icon>
        </template>
        交卷
      </n-button>
      
    </n-button-group>
</template>


<script setup>
import { ref, computed } from 'vue';
import { LogInOutline as LogInIcon } from "@vicons/ionicons5";
import { useRouter, useRoute } from 'vue-router';
import axios from 'axios';
import { useMessage, useDialog } from 'naive-ui';
import { CheckStudentTableAPI, GetQuestionAPI, GetAnswerAPI } from '@/config/ApiRoutes'
const message = useMessage();
const router = useRouter();
const route = useRoute();
const emit = defineEmits(['start-countdown', 'stop-countdown']);
const props = defineProps(['NewPermissions']);
const ModStatus = inject('ModStatus');
const class_option = defineModel("class_option")
const type_option = defineModel("type_option")
const timeData = inject('timeData');
let Question= defineModel("QuestionObj")
let answer_value= defineModel("AnswerObj")
const questionState = async (class_option, type_option, id) => {
  try {
    const response = await axios.get(CheckStudentTableAPI, {
      params: {
        class_option: class_option,
        type_option: type_option,
        student: id
      },
      withCredentials: true,
    });
    return response.data.length === 0;
  } catch (error) {
    message.error("處理過程發生錯誤:作答記錄檢查失敗");
    throw error;  // This will allow the calling function to handle the error.
  }
}


const handleClick1 = async () => {
  let flag = await questionState(class_option.value, type_option.value, props.NewPermissions.name.value)
  if(ModStatus.value == "test" ){
    flag = true
    console.log({
      flag: flag,
      ModStatus: ModStatus.value
    })
  }

  if((class_option.value == undefined) || (type_option.value == undefined)){
    message.warning("請選擇課程名稱及範圍")
  }
  if(flag&&(class_option.value !== undefined)&& (type_option.value !== undefined)){
    emit('start-countdown');
    axios.get(GetQuestionAPI, {
      params: {
      class_option: class_option.value,
      type_option: type_option.value,
    },
    withCredentials: true,
    })
    .then(response => {
      Question.value = response.data
      if (response.data.length > 0) {
        const item = response.data[0]; // 只关注第一个题目
        const now = new Date(); // 获取当前本地时间
        // 转换 start_time 和 end_time 为 Date 对象
        const startTime = new Date(item.start_time);
        const endTime = new Date(item.end_time);
        // 检查当前时间是否在第一个题目的 start_time 和 end_time 之间
        if( (now <= startTime) || (now >= endTime) ){
          message.error("非本次測驗時間!!!");       
        } else if (now >= startTime && now <= endTime){
          // 處理student_table_state的狀態
          emit('start-countdown');
          Question.value = response.data; // 使用响应数据更新 Question 对象
          button1Clicked.value = true;
          addTimeObject();
          router.push({
            name: 'question',
            params: {
              id: props.NewPermissions.name.value,
              class: class_option.value, // 科目
              sessionRange: type_option.value, // 範圍
            },
          });
        }
      } else {
        message.error("没有題目");
      }
    })
    .catch(error => {
      message.error("處理過程發生錯誤:題目資訊獲取失敗");
    });
  }else if((class_option.value !== undefined)&& (type_option.value !== undefined)){
    message.error("已作答過")
    // message.error("導航守衛已拒絕此操作")
  }
};
const getAnswer = ()=>{
  axios.get(GetAnswerAPI, {
    params: {
    class_option: class_option.value,
    type_option: type_option.value,
  },
  withCredentials: true,
  })
    .then(response => {
      answer_value.value = response.data 
      message.info("已交卷 d(`･∀･)b ")
    })
    .catch(error => {
      message.error("處理過程發生錯誤:資料獲取失敗");
    });
}
function addTimeObject() {
  const newTimeIndex = class_option.value + type_option.value;
  const found = timeData.value.find(item => item.index === newTimeIndex);
  if (!found) {
    timeData.value.push({
      index: newTimeIndex,
      time: timeData.value[0].time,  // 默认时间值
      class: class_option.value,
      session: type_option.value,
    });
  }
}
function killTimeObject() {
  const { id, class: className, sessionRange } = route.params;
  const newTimeIndex = className + sessionRange;
  const index = timeData.value.findIndex(item => item.index === newTimeIndex);
  timeData.value[index].time = -1
}
const handleClick2 = () => {
  killTimeObject();
  emit('stop-countdown');
  button2Clicked.value = true;
  alert("將排入批改排程", getAnswer())
  // dialog.info({
  //   title: "通知",
  //   content: "排入批改排程?",
  //   positiveText: "確定", 
  //   maskClosable: false,
  //   closable: false,
  //   onPositiveClick: () => {
  //     getAnswer();
  //   },
  // });
};

const button1Clicked = ref(false);
const button2Clicked = ref(false);


// 计算属性，判断按钮1是否可点击
const canClickButton1 = computed(() => {return route.name !== 'question';});

// 计算属性，判断按钮2是否可点击
const canClickButton2 = computed(() => {return route.name === 'question';});

defineExpose({ handleClick2 });// 通过 expose 使方法可以被父组件调用,讓倒數計時結束觸發交卷
</script>