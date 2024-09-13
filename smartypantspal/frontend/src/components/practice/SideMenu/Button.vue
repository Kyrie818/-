<template>
    <n-button-group size="small">
        <!-- Button to start the quiz -->
        <n-button type="default" @click="practice()" :disabled="!bothSelected">
            <template #icon>
                <n-icon><log-in-icon /></n-icon>
            </template>
            出題
        </n-button>
        <n-button type="default" @click="exit()" :disabled="isDisabled">
            <template #icon>
                <n-icon><log-in-icon /></n-icon>
            </template>
            離開
        </n-button>
    </n-button-group>
</template>

<script setup>
import { ref, computed, onMounted, inject } from 'vue';
import { LogInOutline as LogInIcon } from '@vicons/ionicons5';
import { useRouter, useRoute } from 'vue-router';
import axios from 'axios';
import { useMessage, useDialog } from 'naive-ui';
import { CheckStudentTableAPI, GetQuestionAPI, GetAnswerAPI, UpdatePracticeRecordAPI, UploadPracticeRecordAPI } from '@/config/ApiRoutes';

// Initialize message and router utilities
const message = useMessage();
const router = useRouter();
const route = useRoute();
const dialog = useDialog();  

// Define properties passed to this component
const props = defineProps(['NewPermissions']);
// Define models for data binding
const class_option = defineModel('class_option');
const type_option = defineModel('type_option');
let Question = defineModel('QuestionObj');
const currentIndex = inject('currentIndex');
const answeredQuestions = inject('answeredQuestions');
const theme = inject('theme');
const bothSelected = inject('bothSelected');
const isDisabled = computed(() => route.path !== '/main/practice/question');
let practice_id = inject('practice_id');
console.log(practice_id.value);  
let date = new Date(); 

onMounted(() => {
    if (route.path === '/main/practice/question') {
        router.push('/main/practice/record');
    }
});

// Handler for starting the quiz 
const practice = async () => {
    axios.post(UploadPracticeRecordAPI, {
        params: {
            class_option: class_option.value,
            class_range: type_option.value,
            date: formatDateTime(date)
        },
        withCredentials: true,
    }).then((response) => {
        console.log(response.data.insertId);
        practice_id.value = response.data.insertId;
        console.log(practice_id);
        axios.get(GetQuestionAPI, {
            params: {
                class_option: class_option.value,
                type_option: '練習', // Hardcoded session type for the quiz
                class_range: type_option.value,
            },
            withCredentials: true,
        }).then((response) => {
            Question.value = response.data; // Update Question object with response data
            if (currentIndex) {
                console.log('currentIndex:', currentIndex);
                currentIndex.value = 0; // Set currentIndex to 0
                answeredQuestions.value.clear();
            }
            button1Clicked.value = true;
            router.push({
                name: 'quiz', // Navigate to the 'quiz' route
            });
            
        })
        .catch((error) => {
            console.log(error); // Log error to the console
            message.error('處理過程發生錯誤:題目資訊獲取失敗');
        });
    }).catch((error) => {
        console.log(error);
    });
    
};
const exit = () => {
    // dark theme -> yellow
    if (!theme.value) {
        dialog.warning({
            title: '確認',
            content: '確定要離開練習頁面嗎？',
            negativeText: '是',
            positiveText: '否',
            onPositiveClick: () => message.warning('已取消'),
            onNegativeClick: () => {
                message.success('已離開');
                //router.push({ name: 'record' }); // Redirect to the record page
                updateRecord();
            },
        });
    } 
    // light theme -> green
    else {
        dialog.success({
            title: '確認',
            content: '確定要離開練習頁面嗎？',
            negativeText: '是',
            positiveText: '否',
            onPositiveClick: () => message.warning('已取消'),
            onNegativeClick: () => {
                message.success('已離開');
                //router.push({ name: 'record' }); // Redirect to the record page
                updateRecord();
            },
        });
    }
};

function updateRecord(){
    axios.post(UpdatePracticeRecordAPI, {
        params: {
            score: 75,
            practice_id: practice_id.value,
        },
        withCredentials: true,
    }).then((response) => {
        console.log(response);
        router.push({
            name: 'record', // Navigate to the 'record' route
        });
    }).catch((error) => {
        console.log(error);
    });
}

function formatDateTime(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = `0${d.getMonth() + 1}`.slice(-2);
    const day = `0${d.getDate()}`.slice(-2);
    // const hour = `0${d.getHours()}`.slice(-2);
    // const minute = `0${d.getMinutes()}`.slice(-2);
    // const second = `0${d.getSeconds()}`.slice(-2);
    return `${year}-${month}-${day}`;
    return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

// Reactive flag for button click
const button1Clicked = ref(false);
const button2Clicked = ref(false);
defineExpose({ handleClick2: exit });

</script>

<style scoped></style>
