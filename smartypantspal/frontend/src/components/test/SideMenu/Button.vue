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
import { ref, onBeforeUnmount, computed, watch, watchEffect } from 'vue';
import { LogInOutline as LogInIcon } from "@vicons/ionicons5";
import { useRouter, useRoute } from 'vue-router';
import axios from 'axios';
import { useMessage, useDialog } from 'naive-ui';
import { CheckStudentTableAPI, GetQuestionAPI, GetAnswerAPI } from '@/config/ApiRoutes'
import { Alert } from 'bootstrap';
const dialog = useDialog();
const message = useMessage();
const router = useRouter();
const route = useRoute();
const emit = defineEmits(['start-countdown', 'stop-countdown']);
const props = defineProps(['NewPermissions']);

const class_option = defineModel("class_option")
const type_option = defineModel("type_option")
const timeData = inject('timeData');
// const emit = defineEmits(['themeChange', 'PermissionsUpdate']);
let Question= defineModel("QuestionObj")
let answer_value= defineModel("AnswerObj")
const questionState = async (class_option, type_option, id) => {
  try {
    // console.log({class_option: class_option,
    //     type_option: type_option,
    //     student: id})
    const response = await axios.get(CheckStudentTableAPI, {
      params: {
        class_option: class_option,
        type_option: type_option,
        student: id
      },
      withCredentials: true,
    });
    // console.log('response.data.length: ', response.data.length);
    return response.data.length === 0;
  } catch (error) {
    console.error('API error: ', error);
    throw error;  // This will allow the calling function to handle the error.
  }
}


const handleClick1 = async () => {
  const flag = await questionState(class_option.value, type_option.value, props.NewPermissions.name.value)
  // console.log(flag)
  if(flag){
    emit('start-countdown');
    // console.log("QuestionObj.value:", Question.value)
    // console.log("QuestionObj:", Question)
    // console.log({
    //   id: props.NewPermissions.name.value,
    //   class: class_option.value,
    //   sessionRange: type_option.value
    // });
    // console.log(class_option.value,'SDSDSD')
    axios.get(GetQuestionAPI, {
      params: {
      class_option: class_option.value,
      type_option: type_option.value,
    },
    withCredentials: true,
    })
    .then(response => {
      // console.log('Original response: ', response.data);
      Question.value = response.data
      if (response.data.length > 0) {
        const item = response.data[0]; // 只关注第一个题目
        const now = new Date(); // 获取当前本地时间
        console.log(item.start_time)
        // 转换 start_time 和 end_time 为 Date 对象
        const startTime = new Date(item.start_time);
        const endTime = new Date(item.end_time);

        // console.log(`Adjusted start_time for first question: ${startTime}`);
        // console.log(`Adjusted end_time for first question: ${endTime}`);

        // 检查当前时间是否在第一个题目的 start_time 和 end_time 之间
        if( (now <= startTime) || (now >= endTime) ){
          // console.log("非本次測驗時間!!!");
          message.error("非本次測驗時間!!!");       
        } else if (now >= startTime && now <= endTime){
          // 處理student_table_state的狀態
          // console.log(props.NewPermissions.name.value,'WDSD')
          // post_student_table_state_function()
          emit('start-countdown');
          Question.value = response.data; // 使用响应数据更新 Question 对象
          // console.log("Adjusted QuestionObj.value:", Question.value);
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
        // console.log("没有题目数据");
        message.error("没有題目");
      }
    })
    .catch(error => {
      // console.error(error);
      // message.error('something went wrong');
    });
  }else{
    // button1Clicked.value = !button1Clicked.value
    // console.log(flag)
    message.error("導航守衛已拒絕此操作")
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
      // console.log("!!!!!!!!!!!");
      // console.log("@@", response.data[2].authInfo.isboss);
      // console.log('response ', response.data,response)
      // console.log("1111AnswerObj.value:", answer_value.value)
      // console.log("AnswerObj:", answer_value)
      // console.log(response.data)
      answer_value.value = response.data
      
      // console.log("AnswerObj:", answer_value)

      // emit('login-success', response.data); //no use now
    })
    .catch(error => {
      // console.error(error);
      // message.error('something went wrong');
    });
}
function addTimeObject() {
  const newTimeIndex = class_option.value + type_option.value;
  const found = timeData.value.find(item => item.index === newTimeIndex);
  if (!found) {
    console.log(newTimeIndex)
    timeData.value.push({
      index: newTimeIndex,
      time: timeData.value[0].time,  // 默认时间值
      class: class_option.value,
      session: type_option.value,
    });
  }
  // console.log(timeData)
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
  // console.log(route)
  // const RouteName = route.name;
  // let unwatch;  // 用於存儲watch的返回值以便停止監聽

  // if (RouteName === 'question') {
  //   unwatch = router.afterEach((to, from) => {
  //     getAnswer();
  //     dialog.destroyAll();
  //     if (unwatch) unwatch();  // 路由變化後停止監聽
  //   });
  // }
  let answer = confirm("即將排入批改排程")
  if(answer){
      getAnswer()
      message.info("已交卷 d(`･∀･)b ")
    }else{
      alert("你無法取消 (ﾉ>ω<)ﾉ ", getAnswer())
    }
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

// 处理按钮1点击事件
const handleClickButton1 = () => {
  // console.log('Button 1 clicked');
  // 设置 button1Clicked 为 true，使得按钮2可点击
  button1Clicked.value = true;
  
};

// 处理按钮2点击事件
const handleClickButton2 = () => {
  // console.log('Button 2 clicked');
  // 执行按钮2的逻辑

};

defineExpose({ handleClick2 });// 通过 expose 使方法可以被父组件调用,讓倒數計時結束觸發交卷
</script>