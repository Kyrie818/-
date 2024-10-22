<!-- 01-Home.vue -->
<template>
    <div class="page">
        <div class="Main" :style="{ fontSize: fontSize + 'px' }">
            <n-grid cols="1 1380:4 1835:2" :x-gap="12" :y-gap="12">
                <!-- 公告區 -->
                <n-gi span="2">
                    <n-card tag="div" class="announce" style="height: 600px; border-radius: 10px;">
                        <h2 style="font-size: 24px; margin-top: 20px;">公告</h2>
                        <!-- Infinite scroll for announcements -->
                        <n-scroll style="height: 300px;" :distance="10" @load="handleLoad">
                            <!-- <div v-for="i in 5" :key="i" class="item" style="font-size: 16px; height: 65px;">公告訊息{{ i }}</div> -->
                            <div  :key="i" class="item" style="font-size: 16px; height: 65px;">暫無公告</div>
                        </n-scroll>
                        <div style="position: absolute; bottom: 50px; ">
                            <n-badge :value="2" dot :offset="[0, 1]">
                                <n-button type="info" @click="goToRoute('announce')" block>查看所有公告</n-button>
                            </n-badge>
                        </div>
                    </n-card>
                </n-gi>
                <n-gi span="2">
                    <n-card tag="div" class="section activity" style="height: 600px;">
                        <h2 style="font-size: 24px;">訊息</h2>
                        <n-scroll style="height: 500px;">
                            <div v-for="(message, index) in messages" :key="index" class="message-item" 
                            @mouseenter="hover = index" @mouseleave="hover = null" 
                            :style="{ boxShadow: hover === index ? '0 4px 8px rgba(0, 0, 0, 0.2)' : 'none'}">
                                <n-space align="center" justify="space-between" style="padding: 10px;">
                                    <!-- <n-checkbox v-model="message.selected"></n-checkbox> -->
                                    <div style="flex-grow: 1; cursor: pointer; font-size: 16px; position: relative; margin-left: 200px" @click="openModal(message.subject)">
                                        <n-icon v-if="message.important" size="20"><star-icon /></n-icon>
                                        <span>{{ message.subject }}</span>
                                        <div style="font-size: 16px; color: #999; position: absolute; margin-left: 300px; bottom: 0; width: 50px;">{{ "10/18" }}</div>
                                    </div>
                                    <!-- <n-icon :component="message.important ? starred : unstar" size="20" @click.stop="toggleImportant(message)" /> -->
                                </n-space>
                            </div>
                        </n-scroll>
                        <div style="position: absolute; bottom: 50px;">
                            <n-button type="info" @click="showForm = true" block>
                                問題回報
                            </n-button>
                        </div>
                    </n-card>
                </n-gi>
            </n-grid>
        </div>
    </div>
        <!-- Mail Modal -->
        <Mail :show="showMail" @after-leave="handleAfterLeave"/>
        <n-modal v-model:show="showForm" class="custom-card" preset="card" style="width: 600px; height: 400px;" title="問題回報" size="small" :bordered="false" :segmented="segmented">
            <n-form :model="formData" ref="formRef" :rules="rules">
                <n-form-item  path="reportContent">
                    <n-input
                        v-model="formData.reportContent"
                        type="textarea"
                        placeholder="請輸入問題描述..."
                        rows="10"
                    />
                </n-form-item>
            </n-form>
            <template #footer>
                <n-space justify="end">
                    <n-button type="primary" @click="submitReport">提交</n-button>
                    <n-button @click="closeForm">取消</n-button>
                </n-space>
            </template>
        </n-modal>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useMessage } from 'naive-ui';
import Mail from '@/components/Home/mail.vue';
import { addRecordAPI } from'@/config/ApiRoutes';
import { StarOutline as unstar, Star as starred } from '@vicons/ionicons5';
import axios from 'axios';
const PermissionsRef = inject('PermissionsRef')
const message = useMessage();
const router = useRouter();
if(!PermissionsRef.isboss.value){
    router.replace('/main/practice/record')
    message.warning('權限不足')
}
// Initialize refs for container and router
const container = ref(null); 

const showMail = ref(false);
const selectedMessageContent = ref('');
const showForm = ref(false);
const fontSize = inject('fontSize');

const count = ref();
// Function to handle infinite scroll loading
const handleLoad = () => {
    count.value += 1;
};

const hover = ref(null);
const messages = ref([
    { subject: '歡迎加入', important: false, selected: false },
    { subject: '系統維護通知', important: false, selected: false },
    { subject: '回復您的信件', important: false, selected: false },
]);

const openModal = (subject) => {
    selectedMessageContent.value = subject;
    showMail.value = true;
};
const handleAfterLeave = () => {
    showMail.value = false;
};
const toggleImportant = (message) => {
    message.important = !message.important;
};

const formData = ref({
    reportContent: '',
});

const rules = {

};
const submitReport = () => {
    showForm.value = false;
    formData.value.reportContent = '';
};
const closeForm = () => {
    showForm.value = false;
    formData.value.reportContent = '';
};

// Function to navigate to different routes
const goToRoute = (name) => {
    if (name == 'announce') {
        message.warning('頁面建置中');
        add_record('查看所有公告');

    }
    else if(name == 'history') {
        router.push({ name });
    }
};

function add_record(action) {
    axios.get(
        addRecordAPI, {
            params: {
                action: action
            },
            withCredentials: true,
        }
    )
    .then(
        response => {

        }
    )
    .catch(
        error => {
            console.log("紀錄錯誤");
        }
    )
}

watch(fontSize, (newSize) => {
    document.documentElement.style.setProperty('--global-font-size', `${newSize}px`);
});
// Set up event listeners and DOM manipulations on component mount
onMounted(() => {
    document.documentElement.style.setProperty('--global-font-size', `${fontSize.value}px`);
    const containerElement = container.value;
    if (containerElement) {
        const cloneContainer = containerElement.cloneNode(true);
        cloneContainer.classList.add('duplicate');
        containerElement.append(cloneContainer);

        containerElement.addEventListener('click', () => {
            containerElement.classList.add('slide', 'no-load');
            const rows = containerElement.querySelectorAll('.row');
            const lastRow = rows[rows.length - 1];
            lastRow.addEventListener('animationend', () => {
                containerElement.classList.remove('slide');
            });
        });
    }
});
</script>

<style scoped>
:root {
    --global-font-size: 16px;
}

.item, .section, h2, p, .n-button, .n-card_content, .n-card, .n-timeline {
    font-size: var(--global-font-size);
}

.Main {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 75%;
    padding: 20px;
    font-size: var(--button-font-size);
}
.page {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    /* height: 93vh; */
}
.section {
    padding: 20px;
    border-radius: 10px;
}

.message-item {
    display: flex;
    transition: box-shadow 0.3s ease;
    padding: 10px;
    background-color: rgba(2, 172, 223, 0.045);
    margin-bottom: 10px;
}
.message-item:hover {
    cursor: pointer;
}

h2 {
    margin-top: 0;
}
.n-button {
    height: 40px;
    width: 100%;
}
.item {
    display: flex;
    align-items: center;
    height: 46px;
    justify-content: center;
    margin-bottom: 10px;
    background-color: rgba(2, 172, 223, 0.045);
}

.item:last-child {
    margin-bottom: 0;
}
@media (max-width: 1380px) {
    .page {
        display: flex;
        flex-direction: column;
    }
}
</style>
