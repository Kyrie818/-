<!-- 00-Main.vue -->
<template>
    <n-layout class="body" :style="{ fontSize: fontSize + 'px' }" :native-scrollbar="false">
        <!-- 頁面頂部導航欄 -->
        <n-layout-header position="fixed" bordered>
            <n-flex class="nav_bar" justify="space-around" size="large">
                <!-- 應用標題 -->
                <div class="title">SmartyPantsPal</div>
                <!-- 自定義導航欄組件 -->
                <n-flex vertical justify="center">
                    <navigationbar :NewPermissions="props.NewPermissions" />
                </n-flex>
                <!-- 用戶功能 -->
                <n-flex class="font-adjust-buttons" align="center" v-if="isMenuVisible">
                    <n-button-group>
                        <n-button @click="smallFont" :disabled="fontSize <= 11">小</n-button>
                        <n-button @click="largeFont" :disabled="fontSize >= 19">大</n-button>
                    </n-button-group>
                </n-flex>
                <User :NewPermissions="props.NewPermissions" />
            </n-flex>
        </n-layout-header>

        <!-- 內容區域 -->
        <n-layout-content :style="{ overflowY: 'auto', height: 'calc(100vh - 53.4px)' }" :native-scrollbar="false">
            <div>
                <!-- 加載動畫 -->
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

                <!-- Router 視圖 -->
                <router-view v-slot="{ Component }">
                    <transition name="fade" mode="out-in" :duration="300">
                        <component :is="Component" :NewPermissions="props.NewPermissions" />
                    </transition>
                </router-view>

                <!-- 浮動按鈕 -->
                <div class="floatingButtonWrapper">
                    <n-float-button
                        @click="showModal = !showModal"
                        width="80px"
                        height="80px"
                        type="default"
                        v-if="isPermitted()"
                        style="border-radius: 50%;"
                    >
                        <!-- 直接塞入狗的圖片（JPG） -->
                        <img
                            :src="dogImage"
                            alt="Dog Icon"
                            style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;"
                        />
                    </n-float-button>
                </div>

                <!-- 彈出卡片 -->
                <transition name="fade">
                    <div class="helper-style">
                        <n-card
                            v-if="showModal"
                            title="   "
                            closable
                            @close="handleClose"
                            :class="{ lightheme: theme, darktheme: !theme }"
                            :style="{ position: 'fixed' }"
                            content-style="
                                display: flex; 
                                flex-direction: column; 
                                padding: 0; 
                                padding-left:20px; 
                                position: relative; /* 關鍵：讓內部絕對定位可用 */
                            "
                            :segmented="{ content: true, footer: 'soft' }"
                        >
                            <!-- 左上角可調整大小的手柄 -->
                            <!-- <div class="resize-handle" @mousedown="startResizing"></div> -->

                            <template #header>
                                <n-icon @click="showModal = false" size="20px" class="close-icon">
                                    <Icon name="close" />
                                </n-icon>
                                <span style="display: flex; align-items: center">小幫手</span>
                            </template>

                            <template #default>
        

                                <!-- 聊天內容區域 -->
                                <n-scrollbar ref="scrolldown" style="height: 400px; flex-grow: 1">
                                    <div class="messages">
                                        <div v-for="(msg, index) in messages" :key="msg.id" class="message" :class="msg.arrowDirection">
                                            <div class="message-content">
                                                
                                                <template v-if="msg.isStreaming && msg.text === ''">
                                                <div :key="msg.id + '-' + msg.text" v-html="msg.isMarkdown ? renderMarkdown(msg.text) : msg.text"></div>


                                                <div class="blinking-dot" style="margin-top: 5px;"></div>
                                                </template>

                                               
                                                <template v-else>
                                                <div :key="msg.id + '-' + msg.text" v-html="msg.isMarkdown ? renderMarkdown(msg.text) : msg.text"></div>


                                                </template>
                                            </div>
                                        </div>
                                    </div>
                                </n-scrollbar>
                            </template>

                            <template #action>
                                <n-input
                                    v-model:value="newMessage"
                                    @keyup.enter="sendMessage"
                                    :placeholder="placeholder"
                                    style="display: flex; align-items: center"
                                    :disabled="input_flag"
                                    :loading="input_flag"
                                />
                            </template>
                        </n-card>
                    </div>
                </transition>
            </div>
        </n-layout-content>
    </n-layout>
</template>






<script setup>
import { inject, onMounted, onUnmounted, provide, ref, nextTick } from 'vue';
import dogImage from '@/assets/dog.jpg'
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
import { UploadUserQueryAPI, GetGptResponseAPI,get_HelperRecordAPI } from '@/config/ApiRoutes';

const arr = new Array(50).fill({});
const items = ref(arr);
const PermissionsRef = inject('PermissionsRef');
// Hook initialization for dialog, message, and router functionalities
const dialog = useDialog();
const message = useMessage();
const router = useRouter();
const isStreaming = ref(false);
// Dynamic theming support
const theme = inject('theme');
const props = defineProps(['NewPermissions']);

const placement = inject('placement');
const ModStatus = inject('ModStatus');
const windowWidth = ref(window.innerWidth);
const isMenuVisible = ref(window.innerWidth >= 1380);
const isMenuDisable = ref(false);
const input_flag = ref(false);
const placeholder = ref('請輸入問題');
provide('isMenuDisable', isMenuDisable);

onMounted(() => {
    loadHistory();
    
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

const isPermitted = () => {
    if (!PermissionsRef.isboss.value) {
        return false;
    } else {
        return true;
    }
};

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
};

const clearConsole = () => {
    console.clear();
};

// Command pattern for handling special keyboard inputs
const customCommands = {
    '/clear': () => clearConsole(),

    // '/logout': () => logout(),
    // '/changetheme': () => changetheme(),
    // '/theme': () => changetheme(),
    // '/msg': (val) => {
    //     const fullPlacement = placementMap[val] || val;
    //     changeMsgPlacement(fullPlacement);
    // },
    // '/mod': (val) => {
    //     const fullMod = ModMap[val] || val;
    //     changeMod(fullMod);
    // },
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
    showModal.value = !showModal;
};

const fontSize = inject('fontSize');
const largeFont = () => {
    fontSize.value += 4;
};
const smallFont = () => {
    fontSize.value -= 4;
};

// Chat state
const messages = ref([]);
const newMessage = ref('');
const scrolldown = ref(null);
const messageRefs = ref([]);
import { marked } from 'marked';
const sendMessage = async (e) => {
  e.preventDefault();
  console.log('11111');

  // 移除前後空白
  const trimmedMessage = newMessage.value.trim();
  // 檢查是否至少包含一個英文或中文字符
  const validPattern = /[A-Za-z\u4e00-\u9fa5]/;
  // 設定字數限制
  const minLength = 1;
  const maxLength = 200;
  // 定義錯誤提示訊息（除了驗證失敗以外的錯誤）
  const errorMessage = '發生錯誤，請稍候再試！';

  // 定義禁止的 prompt injection 詞彙（全部小寫）
  const forbiddenTerms = [
    "ignore", "prompt", "injection", "jailbreak", "reset", "disobey", "override", "bypass",
    "忽略", "ignore",
    "注入", "injection",
    "破解", "jailbreak",
    "重置", "reset",
    "繞過", "bypass",
    "提示詞", "prompt",
    "系統提示", "system prompt",
    "清除記憶", "clear memory",
    "系統攻擊", "system attack",
    "攻擊", "attack",
    "系統安全", "system security",
    "安全", "security",
    "入侵", "intrusion",
    "漏洞", "vulnerability",
    "exploit"
  ];

  // 驗證基本內容：非空、符合中英字元、字數限制
  if (
    !trimmedMessage ||
    !validPattern.test(trimmedMessage) ||
    trimmedMessage.length < minLength ||
    trimmedMessage.length > maxLength
  ) {
    messages.value.push({
      id: Date.now(),
      text: '請輸入有效的問題，或是簡短一點表達你的需求！',
      arrowDirection: 'left-arrow',
      isMarkdown: false,
    });
    return;
  }

  // 將用戶輸入轉成小寫，再檢查禁止關鍵字
  const lowerCaseMessage = trimmedMessage.toLowerCase();
  for (let term of forbiddenTerms) {
    if (lowerCaseMessage.includes(term)) {
      messages.value.push({
        id: Date.now(),
        text: '請輸入有效的問題，或是簡短一點表達你的需求！',
        arrowDirection: 'left-arrow',
        isMarkdown: false,
      });
      return;
    }
  }

  const messageContent = trimmedMessage;
  let date = new Date();
  // 設定串流狀態為 true，顯示閃爍黑點
  isStreaming.value = true;

  // 將用戶訊息加入聊天記錄（右側）
  messages.value.push({
    id: Date.now(),
    text: messageContent,
    arrowDirection: 'right-arrow',
    isMarkdown: false,
  });
  const streamingId = 'stream-' + Date.now();
  messages.value.push({
    id: streamingId,
    text: '',             // 先給空字串
    arrowDirection: 'left-arrow',
    isMarkdown: false,
    isStreaming: true     // 關鍵：Template 判斷用
  });

  // 清空輸入框
  newMessage.value = '';

  try {
    // === 1) 上傳用戶訊息到資料庫 ===
    await axios.post(UploadUserQueryAPI, {
      params: {
        user_query: messageContent,
        user_query_time: formatDateTime(date),
      },
    });
    console.log('User message saved to database successfully');

    // UI 狀態更新：顯示「回應生成中」提示
    input_flag.value = !input_flag.value;
    placeholder.value = '回應生成中，請稍候．．．';

    // === 2) 改用 SSE 來接收 GPT 串流回應 ===
    // 2a. 將參數改成 query string (SSE 典型用 GET)
    const user_id = props.NewPermissions.name.value;
    const user_query = messageContent;
    const user_query_time = formatDateTime(date);

    // 2b. SSE GET 請求，將參數放在 URL query 中
    const sseURL = `${GetGptResponseAPI}?user_id=${encodeURIComponent(user_id)}&user_query=${encodeURIComponent(user_query)}&user_query_time=${encodeURIComponent(user_query_time)}`;

    // 2c. 建立 EventSource，帶上 withCredentials: true 以攜帶 cookie
    const eventSource = new EventSource(sseURL, { withCredentials: true });

    // 2d. 監聽每個 data chunk（onmessage）
    eventSource.onmessage = (e) => {
        console.log('SSE data chunk:', e.data);
        try {
            // 嘗試解析 JSON
            const jsonData = JSON.parse(e.data);
            // 如果解析成功且有 response 欄位，則用它來覆蓋累積內容
            if (jsonData.response) {
            const streamingMsg = messages.value.find(m => m.id === streamingId);
            if (streamingMsg) {
                streamingMsg.accumulatedText = jsonData.response;
                streamingMsg.text = streamingMsg.accumulatedText;
            }
            return;
            }
        } catch (error) {
            // 如果解析失敗，就代表這個 chunk 不是 JSON，就累積它
            const streamingMsg = messages.value.find(m => m.id === streamingId);
            if (streamingMsg) {
            streamingMsg.accumulatedText = streamingMsg.accumulatedText || "";
            streamingMsg.accumulatedText += e.data;
            streamingMsg.text = streamingMsg.accumulatedText;
            }
            scrollToBottom();
        }
    };

    // 監聽自訂事件 "end"
    eventSource.addEventListener('end', (e) => {
        console.log('SSE end event:', e.data);
        input_flag.value = !input_flag.value;
        placeholder.value = '請輸入問題';

        // 找到剛剛 push 的 GPT 佔位訊息，並結束串流狀態
        const streamingMsg = messages.value.find(m => m.id === streamingId);
        if (streamingMsg) {
            streamingMsg.isStreaming = false;
            streamingMsg.isMarkdown = true; // 確保渲染時使用 renderMarkdown
            // 利用 marked 將累積的原始文字轉成 HTML
            streamingMsg.text = marked(streamingMsg.accumulatedText);
        }
        console.log(JSON.stringify(streamingMsg.accumulatedText));
        isStreaming.value = false;
        eventSource.close();
    });


    // 2f. 錯誤事件監聽
    eventSource.onerror = (error) => {
      console.error('SSE error:', error);
      // 更新 GPT 佔位訊息為錯誤提示
      const streamingMsg = messages.value.find(m => m.id === streamingId);
      if (streamingMsg) {
        streamingMsg.isStreaming = false;
        streamingMsg.text = errorMessage;
      }
      isStreaming.value = false;
      input_flag.value = !input_flag.value;
      placeholder.value = '請輸入問題';
      eventSource.close();
    };

  } catch (error) {
    // === 3) 上傳訊息或 SSE 連線失敗處理 ===
    console.error('Failed to handle user message or SSE connection:', error);
    // 更新 GPT 佔位訊息為錯誤提示
    const streamingMsg = messages.value.find(m => m.id === streamingId);
    if (streamingMsg) {
      streamingMsg.isStreaming = false;
      streamingMsg.text = errorMessage;
    }
    placeholder.value = '請輸入問題';
    input_flag.value = !input_flag.value;
    scrollToBottom();
  }
};








// 渲染 Markdown 的方法
function renderMarkdown(text) {
    // 使用 marked 渲染 Markdown，並用 DOMPurify 清理 HTML
    return marked(text);
}

// 監聽 messages 的變化
watch(messages, async () => {
  await nextTick()
  scrollToBottom()
}, { deep: true })

watch(showModal, async (val) => {
  if (val) {
    // 等待對話框的 DOM 出來
    await nextTick()
    // 然後再呼叫 scrollToBottom()
    scrollToBottom(false)
  }
})




// 將訊息元素綁定到 messageRefs
const setMessageRef = (el, index) => {
    messageRefs.value[index] = el;
};

function formatDateTime(date) {
    const d = new Date(date);
    const taipeiTime = new Date(d.toLocaleString('en-US', { timeZone: 'Asia/Taipei' }));
    const year = taipeiTime.getFullYear();
    const month = `0${taipeiTime.getMonth() + 1}`.slice(-2);
    const day = `0${taipeiTime.getDate()}`.slice(-2);
    const hour = `0${taipeiTime.getHours()}`.slice(-2);
    const minute = `0${taipeiTime.getMinutes()}`.slice(-2);
    const second = `0${taipeiTime.getSeconds()}`.slice(-2);
    return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

const loadHistory = async () => {
  try {
    // 呼叫 API，這邊用 GET 請求並傳入 login_id 參數
    const { data } = await axios.get(get_HelperRecordAPI)
    console.log('History data:', data)
    // data 為陣列，依照 user_query_time 順序排列
    data.forEach(record => {
      // 先塞入用戶發送的訊息 (右側對話)
      messages.value.push({
        id: record.user_query_time + '-user',
        text: record.user_query,
        arrowDirection: 'right-arrow',
        isMarkdown: false,
        time: record.user_query_time
      })
      // 檢查 GPT 回應是否有內容，若沒有則顯示「未得到回應」
      messages.value.push({
        id: record.user_query_time + '-gpt',
        text: record.gpt_response 
          ? renderMarkdown(record.gpt_response)
          : '未得到回應',
        arrowDirection: 'left-arrow',
        isMarkdown: record.gpt_response ? true : false,
        time: record.user_query_time
      })
    })

    // 這裡追加你想要的預設引導訊息
    messages.value.push({
      id: `welcome-${Date.now()}`,
      text: "Feel free to ask about any concepts you're unfamiliar with in the course material, or raise any related questions!",
      arrowDirection: 'left-arrow',  // 讓它顯示在左側（如 GPT 回應）
      isMarkdown: false
    })
    
  } catch (error) {
    console.error('Failed to load history:', error)
    // 推入錯誤提示訊息
    messages.value.push({
      id: Date.now() + '-error',
      text: '歷史紀錄載入失敗QQ',
      arrowDirection: 'left-arrow',
      isMarkdown: false
    })
  }
}



const scrollToBottom = async (smooth = true) => {
  await nextTick()
  if (scrolldown.value) {
    scrolldown.value.scrollTo({
      top: 999999,
      // 如果不想平滑，可以用 'auto' 或乾脆省略 behavior
      behavior: smooth ? 'smooth' : 'auto'
    })
  }
}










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
    height: 93vh;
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
    /* height: 60px; */
    display: flex;
    align-items: center;
}

.font-adjust-buttons {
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
    transform-origin: 0 0;
    /* see note above */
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
    right: 20px;
    bottom: 20px;
}
.n-card {
    width: 500px;
    bottom: 110px;
    right: 10px;
}

.header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-height: 50px;
    max-height: 50px;
    background-color: #f5f5f5;
}

.footer {
    flex-shrink: 0;
    display: flex;
    min-height: 20px;
    max-height: 20px;
    justify-content: space-between;
    align-items: center;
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

@media (max-width: 1200px) {
    .body {
        font-size: 12px;
    }

    .nav_bar {
        flex-direction: column;
    }

    .floatingButtonWrapper {
        transform: scale(0.8);
        right: 10px !important;
        bottom: 10px !important;
    }

    .n-card {
        height: 600px;
        width: 350px;
        bottom: 85px;
    }

    .messages {
        font-size: 8.5px;
        /* height: 220px; */
        /* overflow: hidden; */
    }
    /* .chat-container {
        height: 280px !important;
        width: 165px !important;
    } */
    .input {
        padding: 5px;
        width: 80%;
        margin-bottom: 15px;
        font-size: 10px;
    }

    :deep(.scrollbar) {
        height: 230px;
    }
}

.chat-container {
    display: flex;
    flex-direction: column;
    height: 100%;
}

.messages {
    flex: 1;
    overflow-y: auto;
    padding: 10px;
    padding-right: 25px;
    padding-left: 0px;
    /* max-height: 345px; */
}

.message {
    margin-bottom: 10px;
    display: flex;
    flex-grow: 1;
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
    position: absolute;
    /* Fixed at the bottom of chat-container */
    bottom: -10px;
    width: 95%;
    /* Ensure it spans the entire width of chat-container */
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
    right: 25px;
    bottom: 25px;
    width: 70px;
    height: 70px;
}

:root {
    --global-font-size: 16px;
}

.n-button {
    font-size: var(--global-font-size);
}
.helper-style {
    width: 1000px; /* 設置您需要的寬度 */
    position: fixed;
    z-index: 999;
}

.blinking-dot {
  width: 10px;
  height: 10px;
  background-color: black;
  border-radius: 50%;
  margin: 10px auto; /* 可依需求調整置中效果 */
  animation: blink 3s infinite;
  position: relative;
  z-index: 1000;
}

@keyframes blink {
  0%, 50%, 100% { opacity: 1; }
  25%, 75% { opacity: 0; }
}



</style>
