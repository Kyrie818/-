<template>
    <n-button-group size="small">
        <!-- Button to start the quiz -->
        <n-button type="default" @click="handleClick1()">
            <template #icon>
                <n-icon><log-in-icon /></n-icon>
            </template>
            出題
        </n-button>
    </n-button-group>
</template>

<script setup>
import { ref, computed } from 'vue';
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
            button1Clicked.value = true;
            router.push({
                name: 'quiz', // Navigate to the 'quiz' route
            });
        })
        .catch((error) => {
            console.log(error); // Log error to the console
            message.error('An error occurred: Failed to retrieve question information');
        });
};

// Reactive flag for button click
const button1Clicked = ref(false);
</script>
