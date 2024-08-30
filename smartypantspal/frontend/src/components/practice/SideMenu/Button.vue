<template>
    <n-button-group size="small">
        <!-- Button to start the quiz -->
        <n-button type="default" @click="handleClick1()">
            <template #icon>
                <n-icon><log-in-icon /></n-icon>
            </template>
            出題
        </n-button>
        <n-button type="default" @click="handleClick2()">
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

// Define properties passed to this component
const props = defineProps(['NewPermissions']);
// Define models for data binding
const class_option = defineModel('class_option');
const type_option = defineModel('type_option');
let Question = defineModel('QuestionObj');
const currentIndex = inject('currentIndex');
const answeredQuestions = inject('answeredQuestions');

// Handler for starting the quiz
const handleClick1 = async () => {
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
const handleClick2 = () => {
    button2Clicked.value = false;
    alert('即將離開此頁面');
    router.push({ name: 'record' });

};
// Reactive flag for button click
const button1Clicked = ref(false);
const button2Clicked = ref(false);
defineExpose({ handleClick2 });

onMounted(() => {
    if (route.path === '/main/practice/question') {
        router.push('/main/practice/record');
    }
});
</script>

<style scoped></style>
