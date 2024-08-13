<template>
    <div class="Main" :style="{ fontSize: fontSize + 'px' }">
        <div style="padding: 10px; flex-grow: 1; flex-direction: column; display: flex">
            <n-flex vertical>
                <!-- Select component for choosing the subject -->
                <n-select class="side_content" v-model:value="class_options" :options="options1" placeholder="Select Subject" />

                <!-- Select component for choosing the session; allows multiple selections -->
                <n-select class="side_content" v-model:value="type_options" multiple :options="options2" placeholder="Select Session" />

                <!-- Button component with events for starting and stopping the countdown -->
                <Button
                    ref="countdown_finished"
                    @start-countdown="active = true"
                    @stop-countdown="active = false"
                    class="side_content"
                    :class_option="class_options"
                    :type_option="type_options"
                    v-model:QuestionObj="QuestionObj"
                    v-model:AnswerObj="AnswerObj"
                    :NewPermissions="props.NewPermissions"
                ></Button>

                <!-- Timer component that shows based on the showTimer condition -->
                <Timer v-if="showTimer" @countdown-finished="handleCountdownFinished" :active="active" class="side_content" style="justify-content: center"></Timer>

                <!-- Score component that shows based on the showScore condition -->
                <Score v-if="showScore" class="side_content" v-model:totalScoreForChoiceQuestions="totalScoreForChoiceQuestions"></Score>
            </n-flex>
        </div>
    </div>
</template>

<script setup>
import Button from '@/components/practice/SideMenu/Button.vue';
import Timer from '@/components/practice/SideMenu/Timer.vue';
import Score from '@/components/practice/SideMenu/Score.vue';
import { h, computed, ref, onBeforeUnmount, onMounted } from 'vue';
import { NIcon } from 'naive-ui';
import { useRoute } from 'vue-router';

// Get the current route
const route = useRoute();

// Define models for data binding
const QuestionObj = defineModel('QuestionObj');
const totalScoreForChoiceQuestions = defineModel('totalScoreForChoiceQuestions');
const AnswerObj = defineModel('AnswerObj');
const class_options = defineModel('class_options');
const type_options = defineModel('type_options');
const fontSize = inject('fontSize');

// Reactive state for managing timer and active status
const active = ref(false);

// Computed property to show timer based on route name
const showTimer = computed(() => {
    return route.name === 'question';
});

// Define properties passed to this component
const props = defineProps(['NewPermissions']);

// Options for the subject selection dropdown
const options1 = [
    {
        label: 'Computer Vision',
        value: 'CV',
    },
    {
        label: 'Natural Language Processing',
        value: 'NLP',
    },
];

// Options for the session selection dropdown
const options2 = [
    {
        label: 'Week1',
        value: '第一周',
    },
    {
        label: 'Week2',
        value: '第二周',
    },
    {
        label: 'Week3',
        value: '第三周',
    },
];

// Reactive flag for inversion state
const inverted = ref(false);

// Reference to manage countdown completion
const countdown_finished = ref(null);

// Function to handle countdown completion
const handleCountdownFinished = () => {
    if (countdown_finished.value) {
        countdown_finished.value.handleClick2(); // Call method in AnotherComponent
    }
};

// Computed property to show score based on route path
const showScore = computed(() => route.path.includes('/detail'));

watch(fontSize, (newSize) => {
    document.documentElement.style.setProperty('--global-font-size', `${newSize}px`);
});
// Set up event listeners and DOM manipulations on component mount
onMounted(() => {
    document.documentElement.style.setProperty('--global-font-size', `${fontSize.value}px`);
});
</script>

<style>
/* General styling for side_content class */
.side_content {
    display: flex; /* Use Flexbox for layout */
    justify-content: center; /* Center content horizontally */
    width: 100%; /* Element width fills the container */
    margin-bottom: 2.5rem; /* Bottom margin for spacing */
}

:root {
    --global-font-size: 16px; /* 初始值，將由 Vue 的 fontSize ref 動態更新 */
}

.item,
.section,
h2,
p,
th,
svg,
.n-button,
.n-card_content,
.side_content,
.n-base-selection {
    font-size: var(--global-font-size);
}

.Main {
    font-size: var(--button-font-size);
}
</style>
