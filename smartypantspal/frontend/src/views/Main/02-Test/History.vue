<template>
    <n-flex class="body" vertical ref="tableContainer">
        <!-- Scrollable container for the main content -->
        <n-flex justify="space-around" size="large" class="scroll-wrapper">
            <n-flex vertical class="table-wrapper">
                <!-- Data Table -->
                <n-data-table class="table"
                    :columns="columns"
                    :data="sortedRecords"
                    size="large"
                    striped
                    style="table-layout:auto; max-height:500px; min-width: 100%;" />
            </n-flex>
        </n-flex>
    </n-flex>
</template>



<script setup>
import { ref, onMounted, computed, watch, inject } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { EnterOutline as EnterOutlineIcon } from '@vicons/ionicons5';
import { NIcon } from 'naive-ui';
import { GetTestRecordAPI, addRecordAPI } from '@/config/ApiRoutes';

const router = useRouter();
const props = defineProps(['NewPermissions']);
let records = ref([]);
let sortType = ref('score');  // Default sorting by 'score'
let isReverse = ref(false);
const recordData = inject('recordData');
const tableContainer = ref(null);
const bothSelected = inject('bothSelected');
const class_option = defineModel('class_options');

// Function to record student activity
function add_record(action) {
    axios.get(addRecordAPI, {
        params: { action: action },
        withCredentials: true,
    }).then(() => {
        // console.log("紀錄成功");
    }).catch(() => {
        console.log("紀錄錯誤");
    });
}

const fontSize = inject('fontSize');
watch(fontSize, (newSize) => {
    document.documentElement.style.setProperty('--global-font-size', `${newSize}px`);
});

// Fetch records when the component is mounted
onMounted(() => {
    // 自動滾動到最左邊
    if (tableContainer.value) {
        tableContainer.value.scrollLeft = 0;
    }

    // 確保頁面縮放為 100%
    document.documentElement.style.zoom = "100%";
    add_record('進入練習系統');
    axios.get(GetTestRecordAPI).then((response) => {
        records.value = response.data;
    }).catch(() => {
        message.error('處理過程發生錯誤:作答紀錄獲取失敗');
    });
});

// Sorting logic
function changeType(type) {
    if (sortType.value === type) {
        isReverse.value = !isReverse.value;
    } else {
        sortType.value = type;
        isReverse.value = false;
    }
}
const sortedRecords = computed(() => {
    return [...records.value].sort((a, b) => {
        if (sortType.value === 'weeks') {
            // Convert the 'weeks' value to a number for correct numerical sorting
            const aWeeks = parseFloat(a.weeks) || 0;
            const bWeeks = parseFloat(b.weeks) || 0;
            return isReverse.value ? bWeeks - aWeeks : aWeeks - bWeeks;
        } else if (sortType.value === 'score') {
            // Convert the 'score' value to a number for correct numerical sorting
            const aScore = parseFloat(a.score) || 0;
            const bScore = parseFloat(b.score) || 0;
            return isReverse.value ? bScore - aScore : aScore - bScore;
        }
        return 0; // 如果有其他排序类型可以在此处理
    });
});

// Format the date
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

// Navigate to the detail page
function todetail(record) {
    clearSideMenu();
    recordData.value = record.test_id;
    router.push({
        name: 'test_Detail',
        // params: {
        //     // id: props.NewPermissions.name.value,
        //     // practice_id: record.practice_id,
        // },
    });
}


function clearSideMenu() {
    class_option.value = null
    bothSelected.value = false;
}


// Define the columns for the n-data-table
const columns = [
    {
        title: '#',
        key: 'index',
        render(row, index) {
            return index + 1;
        }
    },
    {
        title: '課程名稱',
        key: 'class_name',
        render(row) {
            return row.class_name;
        }
    },
    {
        title: '周次',
        key: 'week',
        sorter: 'default', // Enable sorting
        render(row) {
            return row.week;
        }
    },
    {
        title: '測驗分數',
        key: 'score',
        sorter: 'default', // Enable sorting
        render(row) {
            return row.score;
        }
    },
    {
        title: '日期',
        key: 'test_date',
        sorter: 'default', // Enable sorting
        render(row) {
            return row.test_date
        }
    },
    {
        title: '答題記錄',
        key: 'anwser_id',
        render(row) {
            return h(NIcon, {
                onClick: () => todetail(row),
                style: { cursor: 'pointer' },
            }, { default: () => h(EnterOutlineIcon, { style: { fontSize: '23px' } }) });
        },
        align: 'center',
        width: 100
    }

];
</script>

<style scoped>
.body {
    display: flex;
    flex-direction: column;
}

.table {
    width: 1000px;
    margin-left: 20px;
    margin-top: 50px;
    margin-bottom: 50px;
    margin-right: 20px;
    max-height: 1000px;
    /* Adjust the height as needed */
    overflow-y: auto;
}

.no-data {
    text-align: center;
    vertical-align: middle;
    font-size: 20px;
}

:deep().table td,
.table th {
    height: 80px;
    /* Adjust the row height as per your needs */
    line-height: 80px;
    /* Center content vertically */
}

.scroll-wrapper {
    width: 100%;
    overflow-x: auto;
    white-space: nowrap; /* 防止換行，確保橫向滾動 */
    -webkit-overflow-scrolling: touch; /* 讓 iOS 支援流暢滾動 */
}

/* 確保表格內容不會壓縮 */
.table-wrapper {
    min-width: 1000px; /* 強制產生滾動條 */
}

/* 修正 iPhone 滑動問題 */
.scroll-wrapper::-webkit-scrollbar {
    display: none; /* 隱藏滾動條，確保滑動流暢 */
}

</style>
