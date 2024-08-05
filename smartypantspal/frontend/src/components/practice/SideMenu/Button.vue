<template>
 <n-button-group size="small">
      <n-button  type="default" @click="handleClick1()">
        <template #icon>
          <n-icon><log-in-icon /></n-icon>
        </template>
        出題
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
const props = defineProps(['NewPermissions']);
const class_option = defineModel("class_option")
const type_option = defineModel("type_option")
let Question= defineModel("QuestionObj")


const handleClick1 = async () => {
    
    axios.get(GetQuestionAPI, {
      params: {
      class_option: class_option.value,
      type_option: "練習",
      class_range: type_option.value,
      
    },
    withCredentials: true,
    })
    .then(response => {
          Question.value = response.data
          console.log(Question.value);
          // 處理student_table_state的狀態
          Question.value = response.data; // 使用响应数据更新 Question 对象
          console.log(Question.value)
          button1Clicked.value = true;
          router.push({
            name: 'quiz'
          });
        
      
    })
    .catch(error => {
      console.log(error)
      message.error("處理過程發生錯誤:題目資訊獲取失敗");
    });
  
   
  
};

const button1Clicked = ref(false);

</script>