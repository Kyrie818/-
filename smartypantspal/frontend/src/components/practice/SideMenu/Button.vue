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
import { CheckStudentTableAPI, GetQuestionAPI, GetAnswerAPI } from '@/config/ApiRoutes';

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

onMounted(() => {
    if (route.path === '/main/practice/question') {
        router.push('/main/practice/record');
    }
});

// Handler for starting the quiz
const practice = async () => {
    axios
        .get(GetQuestionAPI, {
            params: {
                class_option: class_option.value,
                type_option: '練習', // Hardcoded session type for the quiz
                class_range: type_option.value,
            },
            withCredentials: true,
        })
        .then((response) => {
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
                router.push({ name: 'record' }); // Redirect to the record page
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
                router.push({ name: 'record' }); // Redirect to the record page
            },
        });
    }
};
// Reactive flag for button click
const button1Clicked = ref(false);
const button2Clicked = ref(false);
defineExpose({ handleClick2: exit });

</script>

<style scoped></style>
