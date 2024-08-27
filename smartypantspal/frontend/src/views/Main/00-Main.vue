<!-- 00-Main.vue -->
<template>
    <n-layout class="body" :style="{ fontSize: fontSize + 'px' }">
        <n-layout-header bordered>
            <!-- Navigation bar section -->
            <n-flex class="nav_bar" justify="space-around" size="large">
                <!-- Application title -->
                <div class="title">SmartyPantsPal</div>
                <!-- Custom navigation bar component -->
                <n-flex vertical justify="center">
                    <navigationbar :NewPermissions="props.NewPermissions" />
                </n-flex>
                <!-- User component to handle user related functionalities -->
                <n-flex class="font-adjust-buttons" align="center" v-if="isMenuVisible">
                    <n-button-group>
                        <n-button @click="smallFont" :disabled="fontSize <= 12">小</n-button>
                        <n-button @click="largeFont" :disabled="fontSize >= 20">大</n-button>
                    </n-button-group>
                </n-flex>
                <User :NewPermissions="props.NewPermissions" />
            </n-flex>
        </n-layout-header>

        <n-layout-content :style="{ fontSize: fontSize + 'px' }">
            <!-- Main content area where router views are displayed -->
            <div>
                <loading v-if="theme" v-model:active="isLoading" :can-cancel="false" :is-full-page="false" background-color="rgba(255, 255, 255, 1)" :opacity="1" transition="none">
                    <div class="loadingio-spinner-spinner-2by998twmg8">
                        <div class="ldio-yzaezf3dcmj">
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                        </div>
                    </div>
                    <div class="loading-text">Loading</div>
                </loading>

                <loading v-else-if="!theme" v-model:active="isLoading" :can-cancel="false" :is-full-page="false" background-color="rgba(26, 43, 52, 1)" :opacity="1" transition="none">
                    <div class="loadingio-spinner-spinner-2by998twmg8">
                        <div class="ldio-yzaezf3dcmj">
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                            <div></div>
                        </div>
                    </div>
                    <div class="loading-text">Loading</div>
                </loading>

                <router-view v-slot="{ Component }" :NewPermissions="props.NewPermissions" v-model="theme">
                    <!-- <transition
              :name="transitionName"
              mode="out-in"
              :duration="500"
            > -->
                    <!-- <transition
              name="fade"
              mode="out-in"
              :duration="300"
            >
              <component :is="Component" />
            </transition> -->
                    <component :is="Component" />
                </router-view>

                <div class="floatingButtonWrapper">
                    <n-float-button type="primary" @click="showModal = true" width="70px" height="70px">
                        <n-icon size="30px">
                            <Icon />
                        </n-icon>
                    </n-float-button>
                </div>

                <transition name="fade">
                    <n-card
                        v-if="showModal"
                        title="小幫手"
                        closable
                        @close="handleClose"
                        :class="{ lightheme: theme, darktheme: !theme }"
                        style="width: 300px; height: 500px; position: fixed; bottom: 150px; right: 30px;"
                    >
                        <template #header>
                            <div class="header">
                                <n-icon @click="showModal = false" size="20px" class="close-icon">
                                    <Icon name="close" />
                                </n-icon>
                                <span>小幫手</span>
                            </div>
                        </template>
                        <div class="chat-container">
                            <div class="chat">
                                <n-scrollbar  ref="scrolldown" style="max-height: 345px" trigger="none">
                                    <div class="messages">

                                        <div
                                            v-for="(msg, index) in messages"
                                            :key="msg.id"
                                            class="message"
                                            :class="msg.arrowDirection"
                                            :ref="index === messages.length - 1 ? 'lastMessage' : null"
                                        >
                                        <!-- <div v-for="msg in messages" :key="msg.id" ref="messageRefs" :ref="index === messages.length - 1 ? 'lastMessage' : null" class="message" :class="msg.arrowDirection"> -->
                                            <div class="message-content">{{ msg.text }}</div>
                                        </div>
                                    </div>
                                </n-scrollbar>
                                <div class="input-wrapper">
                                    <input v-model="newMessage" @keydown.enter="sendMessage" placeholder="Type a message..." />
                                </div>
                            </div>
                        </div>
                    </n-card>
            </transition>
            </div>
        </n-layout-content>
    </n-layout>
</template>

<script setup>
import { inject, onMounted, onUnmounted, provide, ref, nextTick } from 'vue';
import navigationbar from '@/components/Main/Navigationbar.vue';
import User from '@/components/Main/User.vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import { useTerminal } from '@/utils/terminal';
import { useMessage, useDialog, NScrollbar } from 'naive-ui';
import { logoutAPI } from '@/config/ApiRoutes';
import Loading from 'vue-loading-overlay';
import 'vue-loading-overlay/dist/css/index.css';
import { ChatbubbleEllipsesSharp as Icon } from '@vicons/ionicons5';

import { useDark, useToggle } from '@vueuse/core'
const isDark = useDark()
const toggleDark = useToggle(isDark)

// Hook initialization for dialog, message, and router functionalities
const dialog = useDialog();
const message = useMessage();
const router = useRouter();

// Dynamic theming support
const theme = inject('theme');
const props = defineProps(['NewPermissions']);
const placement = inject('placement');
const ModStatus = inject('ModStatus');
const windowWidth = ref(window.innerWidth);
const isMenuVisible = ref(window.innerWidth >= 1380);
const isMenuDisable = ref(false);
provide('isMenuDisable', isMenuDisable);

onMounted(() => {
    const handleResize = () => {
        windowWidth.value = window.innerWidth;
    };
    window.addEventListener('resize', handleResize);
    watch(windowWidth, (newWidth) => {
        if (newWidth >= 1380) {
            isMenuVisible.value = true;
        } else {
            isMenuVisible.value = false;
        }

        handleResize();
    });

    onUnmounted(() => {
        window.removeEventListener('resize', handleResize);
    });
});
provide('windowWidth', windowWidth);
provide('isMenuVisible', isMenuVisible);

const isLoading = ref(false);
// const pageOrder = [
//   { regex: /^\/main\/home/, index: 1 },
//   { regex: /^\/main\/test\/*/, index: 2 },
//   { regex: /^\/main\/practice\/*/, index: 3 }
// ]
// const transitionName = ref('slide-right')

// const currentPageIndex = computed(() => {
//   const routePath = router.currentRoute.value.path;
//   const matchingRule = pageOrder.find(rule => rule.regex.test(routePath));
//   return matchingRule ? matchingRule.index : 0;
// });
// let previousPageIndex = 0;
// watch(currentPageIndex, (newIndex) => {
//   transitionName.value = newIndex > previousPageIndex ? 'slide-left' : 'slide-right';
//   console.log({
//     currentPageIndex: currentPageIndex.value,
//     "transitionName.value":transitionName.value,
//     "previousPageIndex":previousPageIndex,
//     "newIndex":newIndex
//   })
//   previousPageIndex = newIndex;
// });

// Route guards for loading state
router.beforeEach((to, from, next) => {
    isLoading.value = true; // Start loading
    isMenuDisable.value = true;
    next();
});
router.afterEach(() => {
    setTimeout(() => {
        // Optionally add a timeout for better UX
        isLoading.value = false; // Stop loading
        isMenuDisable.value = false;
        // console.log('Stop loading')
    }, 500); // Adjust time based on your needs
});

const placementArray = [{ placement: 'top' }, { placement: 'bottom' }, { placement: 'top-left' }, { placement: 'top-right' }, { placement: 'bottom-left' }, { placement: 'bottom-right' }];
const placementMap = {
    '-t': 'top',
    '-b': 'bottom',
    '-tl': 'top-left',
    '-tr': 'top-right',
    '-bl': 'bottom-left',
    '-br': 'bottom-right',
};

// Function to change message placement
const changeMsgPlacement = (newPlacement) => {
    if (!newPlacement) {
        message.info(`Current message placement is ${placement.value}`);
        return;
    }
    const isValidPlacement = placementArray.some((p) => p.placement === newPlacement);
    if (isValidPlacement) {
        placement.value = newPlacement;
        message.info(`Message placement changed to ${newPlacement}`);
        message.info("This change won't save.");
    } else {
        message.error('Invalid placement specified');
        const availablePlacements = placementArray.map((p) => p.placement).join(', ');
        message.info(`Available placements: ${availablePlacements}`, { duration: 10e3, showIcon: false });
    }
};

const ModArray = [
    // Array of available placements for messages
    { Mod: 'test' },
    { Mod: 'normal' },
];
const ModMap = {
    '-t': 'test',
    '-n': 'normal',
};

// Function to change mod status
const changeMod = (newMod) => {
    // console.log(props)
    if (props.NewPermissions.isboss.value) {
        if (!newMod) {
            message.info(`Current mod is ${ModStatus.value}`);
            return;
        }
        const isValidMod = ModArray.some((p) => p.Mod === newMod);
        if (isValidMod) {
            try {
                ModStatus.value = newMod;
                message.info(`Access mod changed to ${newMod}`);
            } catch (error) {
                message.error('An error occurred when changing mod.');
                console.log(error);
            }
        } else {
            message.error('Invalid mod specified');
            const availableMod = ModArray.map((p) => p.Mod).join(', ');
            message.info(`Available mods: ${availableMod}`, { duration: 5e3, showIcon: false });
        }
    } else {
        message.error('Access Denied');
    }
    // console.log({
    //   mod: ModStatus.value
    // })
};

// Function to toggle the theme
const changetheme = () => {
    theme.value = !theme.value;
    message.info('Theme Changed');
    message.info("This change won't save.");
    toggleDark(); // element plus 切換主題
};

const clearConsole = () => {
    console.clear();
}

// Command pattern for handling special keyboard inputs
const customCommands = {
    '/logout': () => logout(),
    '/changetheme': () => changetheme(),
    '/theme': () => changetheme(),
    '/clear': () => clearConsole(),
    '/msg': (val) => {
        const fullPlacement = placementMap[val] || val;
        changeMsgPlacement(fullPlacement);
    },
    '/mod': (val) => {
        const fullMod = ModMap[val] || val;
        changeMod(fullMod);
    },
};

const { handleKeydown } = useTerminal(customCommands);

// Function to handle user logout
const logout = async () => {
    try {
        const response = await axios.post(logoutAPI, {}, { withCredentials: true });
        router.push({ name: 'Login' });
    } catch (error) {
        message.error('Something went wrong during logout');
    }
};

// Event listeners for component lifecycle
onMounted(() => {
    window.addEventListener('keydown', handleKeydown);
    
});
onUnmounted(() => {
    window.removeEventListener('keydown', handleKeydown);
});

const totalScore = ref('');
provide('totalScore', totalScore);

// Modal state
const showModal = ref(false);

// Handle close method
const handleClose = () => {
    showModal.value = false;
};

const fontSize = ref(16);

const largeFont = () => {
    fontSize.value += 4;
};
const smallFont = () => {
    fontSize.value -= 4;
};
provide('fontSize', fontSize);

// Chat state
const messages = ref([]);
const newMessage = ref('');
const scrolldown = ref(null);
const messageRefs = ref([]);

const sendMessage = () => {
    if (newMessage.value.trim()) {
        messages.value.push({ id: Date.now(), text: newMessage.value, arrowDirection: 'right-arrow' });
        newMessage.value = '';

        // 模擬回應訊息
        setTimeout(() => {
            messages.value.push({ id: Date.now() + 1, text: '₍₍ (ง ˘ω˘ )ว ⁾⁾ ', arrowDirection: 'left-arrow' });
        }, 380);
    }
};

// 監聽 messages 的變化，確保每次更新後滾動到底部
// watch(messages, () => {
    // nextTick(() => {
        // if (scrolldown.value) {
        //     const scrollView = scrolldown.value.$el;
        //     console.log(scrolldown.value)
        //     console.log(scrollView)
        //     scrollView.scrollTop = scrollView.scrollHeight;
        // }
    // });
// });
watch(messages, async () => {
    await nextTick();
    const lastMessage = document.querySelector('.messages .message:last-child');
    if (lastMessage) {
        lastMessage.scrollIntoView({ behavior: 'smooth' }); // Scroll to the bottom
    }
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@100;200;300;400;500;600;700;800;900&display=swap');
.title {
    align-self: center;
    font-weight: bold;
    font-size: 2.2em;
    font-family: 'Saira Condensed', sans-serif;
    font-weight: 700;
    font-style: normal;
}
.container {
    display: flex;
    flex-direction: column;
    height: 100vh;
}
.router {
    flex-direction: column;
    flex-grow: 1;
    display: flex;
}
.n-layout .n-layout-scroll-container {
    overflow-x: unset;
}
.nav_bar {
    height: 60px;
    display: flex;
    align-items: center;
}
.font-adjust-buttons{
    margin-left: -200px; 
}

.slide-right-enter-from,
.slide-left-leave-to {
    opacity: 0;
    transform: translateX(-100%);
}
.slide-left-enter-from,
.slide-right-leave-to {
    opacity: 0;
    transform: translateX(100%);
}
.slide-right-leave-from,
.slide-right-enter-to,
.slide-left-leave-from,
.slide-left-enter-to {
    opacity: 1;
}
.slide-right-leave-active,
.slide-right-enter-active,
.slide-left-leave-active,
.slide-left-enter-active {
    transition: all 0.5s;
}
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

@keyframes ldio-yzaezf3dcmj {
    0% {
        opacity: 1;
    }
    100% {
        opacity: 0;
    }
}
.ldio-yzaezf3dcmj div {
    left: 94px;
    top: 48px;
    position: absolute;
    animation: ldio-yzaezf3dcmj linear 1s infinite;
    background: #ffda78;
    width: 12px;
    height: 24px;
    border-radius: 6px / 12px;
    transform-origin: 6px 52px;
}
.ldio-yzaezf3dcmj div:nth-child(1) {
    transform: rotate(0deg);
    animation-delay: -0.9166666666666666s;
    background: #ffda78;
}
.ldio-yzaezf3dcmj div:nth-child(2) {
    transform: rotate(30deg);
    animation-delay: -0.8333333333333334s;
    background: #ffda78;
}
.ldio-yzaezf3dcmj div:nth-child(3) {
    transform: rotate(60deg);
    animation-delay: -0.75s;
    background: #ffda78;
}
.ldio-yzaezf3dcmj div:nth-child(4) {
    transform: rotate(90deg);
    animation-delay: -0.6666666666666666s;
    background: #ffda78;
}
.ldio-yzaezf3dcmj div:nth-child(5) {
    transform: rotate(120deg);
    animation-delay: -0.5833333333333334s;
    background: #ffda78;
}
.ldio-yzaezf3dcmj div:nth-child(6) {
    transform: rotate(150deg);
    animation-delay: -0.5s;
    background: #ffda78;
}
.ldio-yzaezf3dcmj div:nth-child(7) {
    transform: rotate(180deg);
    animation-delay: -0.4166666666666667s;
    background: #ffda78;
}
.ldio-yzaezf3dcmj div:nth-child(8) {
    transform: rotate(210deg);
    animation-delay: -0.3333333333333333s;
    background: #ffda78;
}
.ldio-yzaezf3dcmj div:nth-child(9) {
    transform: rotate(240deg);
    animation-delay: -0.25s;
    background: #ffda78;
}
.ldio-yzaezf3dcmj div:nth-child(10) {
    transform: rotate(270deg);
    animation-delay: -0.16666666666666666s;
    background: #ffda78;
}
.ldio-yzaezf3dcmj div:nth-child(11) {
    transform: rotate(300deg);
    animation-delay: -0.08333333333333333s;
    background: #ffda78;
}
.ldio-yzaezf3dcmj div:nth-child(12) {
    transform: rotate(330deg);
    animation-delay: 0s;
    background: #ffda78;
}
.loadingio-spinner-spinner-2by998twmg8 {
    width: 200px;
    height: 200px;
    display: inline-block;
    overflow: hidden;
    background: rgba(255, 255, 255, 0);
}
.ldio-yzaezf3dcmj {
    width: 100%;
    height: 100%;
    position: relative;
    transform: translateZ(0) scale(1);
    backface-visibility: hidden;
    transform-origin: 0 0; /* see note above */
}
.ldio-yzaezf3dcmj div {
    box-sizing: content-box;
}
.loading-text {
    font-size: 25px;
    text-align: center;
    font-family: 'Saira Condensed', sans-serif;
    font-weight: 700;
    font-style: normal;
}

.floatingButtonWrapper {
    position: fixed;
    z-index: 1000;
    right: 20px;
    bottom: 20px;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px;
    border-bottom: 1px solid #e0e0e0;
    background-color: #f5f5f5;
}

.close-icon {
    cursor: pointer;
    color: #000;
}

.lightheme {
    border: 2px solid hwb(118 53% 19% / 0.548);
}

.darktheme {
    border: 2px solid hwb(192 67% 0% / 0.521);
}

@media (max-width: 1380px) {
    .body {
        font-size: 12px;
    }
    .nav_bar {
        flex-direction: column;
    }
    .floatingButtonWrapper {
        right: 10px;
        bottom: 10px;
        width: 50px;
        height: 50px;
    }
    .chat-container {
        flex-direction: column;
    }
}
@media screen and (min-resolution: 2dppx) {
    .body {
        font-size: 18px; /* Increase font size for high-resolution screens */
    }
    .floatingButtonWrapper {
        right: 15px;
        bottom: 15px;
        width: 60px;
        height: 60px;
    }
}
@media (min-width: 1200px) {
    .floatingButtonWrapper {
        right: 50px;
        bottom: 40px;
        width: 70px;
        height: 70px;
    }
}
.chat-container {
    display: flex;
    flex-direction: column;
    height: 100%;
    position: relative; /* Ensure that input-wrapper is positioned relative to this container */
    width: 105%;
}

.messages {
    flex: 1;
    overflow-y: auto;
    padding: 10px;
    padding-right: 25px;
    padding-left: 0px;
}
.message {
    margin-bottom: 10px;
    display: flex;
    width: 100%;
    overflow-y: auto;
}

.message.right-arrow .message-content {
    background-color: #f1f1f1;
    padding: 10px;
    border-radius: 15px;
    position: relative;
    max-width: 100%;
    display: inline-block;
    margin-left: auto;
    text-align: right;
    overflow-y: auto;
    color: #000;
}

.message.left-arrow .message-content {
    background-color: #f1f1f1;
    padding: 10px;
    border-radius: 15px;
    position: relative;
    max-width: 100%;
    display: inline-block;
    margin-right: auto;
    text-align: left;
    overflow-y: auto;
    color: #000;
}

.input-wrapper {
    border-top: 1px solid #f1f1f1;
    left: -10px;
    padding: 10px;
    display: flex;
    align-items: center;
    position: absolute; /* Fixed at the bottom of chat-container */
    bottom: 0;
    width: 95%; /* Ensure it spans the entire width of chat-container */
}

input {
    flex: 1;
    border: none;
    padding: 10px;
    border-radius: 5px;
    outline: none;
    background-color: #f1f1f1;
    color: #000;
}

.floatingButtonWrapper {
    position: fixed;
    bottom: 30px;
    right: 30px;
    z-index: 1000;
}
</style>
