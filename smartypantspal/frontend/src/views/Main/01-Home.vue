<!-- 01-Home.vue -->
<template>
    <!-- <n-scrollbar style="height: 93vh;" :style="{ fontSize: fontSize + 'px' }"> -->
        <div class="page">
            <div class="Main" :style="{ fontSize: fontSize + 'px' }"  >
                <n-grid cols="1 1380:5 1835:5" :x-gap="12" :y-gap="12">
                    <n-gi span="1">
                        <n-grid cols="1" :x-gap="12" :y-gap="12">
                            <n-gi span="1">
                                <n-card tag="div" class="announce">
                                    <h2>公告</h2>
                                    <!-- Infinite scroll for announcements -->
                                    <!-- <n-scroll style="height: 250px" :distance="10" @load="handleLoad"> -->
                                        <!-- <div v-for="i in 3" :key="i" class="item">公告訊息{{ i }}</div> -->
                                    <!-- </n-scroll> -->
                                    <!-- <n-badge :value="2" dot :offset="[2, 10]"> -->
                                        <!-- <n-button type="info" @click="goToRoute('announce')">查看所有公告</n-button> -->
                                    <!-- </n-badge> -->
                                </n-card>
                            </n-gi>
                            <n-gi span="1">
                                <n-card tag="div" class="announce">
                                    <h2>成績預警</h2>
                                    <!-- Infinite scroll for grade warnings -->
                                    <!-- <n-scroll style="height: 130px" :distance="10" @load="handleLoad">
                                        <div v-for="i in 2" :key="i" class="item">您在課目{{ i }}已被列為預警對象</div>
                                    </n-scroll>
                                    <n-button type="info" @click="goToRoute('scoreWarning')">查看詳情</n-button> -->
                                </n-card>
                            </n-gi>
                        </n-grid>
                    </n-gi>
                    <n-gi span="1 800:3">
                        <n-flex justify="space-around" size="large">
                            <n-grid cols="1 800:1" :x-gap="12" :y-gap="12">
                                <!-- <n-gi>
                                    <n-card tag="div" class="section activity">
                                        <h2>總結報告</h2>
                                        <p>查看最近的學習記錄和成果</p>
                                        <n-progress :percentage="100" />
                                        <n-button type="warning" :disabled="progress < 100" @click="showSummaryReport = true">生成</n-button>
                                    </n-card>
                                </n-gi> -->
                                <n-gi>
                                    <n-card tag="div" class="section exams">
                                        <h2>即將到來的考試</h2>
                                        <p>下一次考試：電腦視覺</p>
                                        <n-button type="primary" @click="goToRoute('record')" >準備考試</n-button>
                                    </n-card>
                                </n-gi>
                            </n-grid>
                            <n-card tag="div" class="section progress">
                                <h2>課程進度</h2>
                                <n-progress :percentage="0"></n-progress>
                                <p>完成了 0% 的課程內容。</p>
                            </n-card>
                        </n-flex>
                    </n-gi>
                    <n-gi span="1 400:1 600:1 800:1">
                        <n-card tag="div" class="calendar" >
                            <h2>測驗系統行事曆</h2>
                            <n-flex>
                                <!-- <n-timeline>
                                    <n-timeline-item
                                        type="error"
                                        title="已逾期"
                                        content="電腦視覺-1"
                                        time="2024-07-25 23:59"
                                    />
                                    <n-timeline-item
                                        type="warning"
                                        title="即將截止"
                                        content="電腦視覺-2"
                                        time="2024-07-27 23:59"
                                    />
                                    <n-timeline-item
                                        type="success"
                                        title="已發佈"
                                        content="電腦視覺-HW3"
                                        time="2024-08-01 23:59"
                                    />
                                    <n-timeline-item
                                        type="success"
                                        title="已發佈"
                                        content="電腦視覺-HW4"
                                        time="2024-08-02 23:59"
                                    />
                                    <n-timeline-item
                                        type="success"
                                        title="已發佈"
                                        content="電腦視覺-HW5"
                                        time="2024-08-03 23:59"
                                    />
                                    <n-timeline-item
                                        type="success"
                                        title="已發佈"
                                        content="電腦視覺-HW6"
                                        time="2024-08-04 23:59"
                                    />
                                </n-timeline> -->
                            </n-flex>
                        </n-card>
                    </n-gi>
                </n-grid>
            </div>
            <!-- Summary Report Modal -->
            <SummaryReport :show="showSummaryReport" />
        </div>
    <!-- </n-scrollbar> -->
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useMessage } from 'naive-ui';
import SummaryReport from '@/components/Home/summary.vue';
import { addRecordAPI } from'@/config/ApiRoutes';
import axios from 'axios';

// Initialize refs for container and router
const container = ref(null);
const router = useRouter();
const message = useMessage();
const showSummaryReport = ref(false);

const fontSize = inject('fontSize');

const count = ref();
// Function to handle infinite scroll loading
const handleLoad = () => {
    count.value += 1;
};

// Function to navigate to different routes
const goToRoute = (name) => {
    if (name == 'announce') {
        message.warning('頁面建置中');

        // 紀錄查看公告行為
        add_record('查看所有公告');

    }
    else if(name == 'scoreWarning') {
        message.warning('頁面建置中');

        // 紀錄查看成績預警行為
        add_record('查看成績預警');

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
            console.log("紀錄成功");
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
    --global-font-size: 16px; /* 初始值，將由 Vue 的 fontSize ref 動態更新 */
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
.announce{
    padding: 10px;
    border-radius: 10px;
    height: 250px;
}
.calendar{
    padding: 10px;
    border-radius: 10px;
    height: 500px;
}

h2 {
    margin-top: 0;
}

/* .section .n-button {
    margin-top: 10px;
} */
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
