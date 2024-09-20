<template>
    <div class="Main" style="height: 91vh;" :style="{ fontSize: fontSize + 'px' }">
        <n-flex justify="space-around" size="large">
            <n-flex vertical>
                <!-- Table to display records -->
                <n-table class="table" striped :data="sortedRecords" :sort="sort" @sort-change="handleSortChange" style="table-layout:fixed">
                    <!-- <n-scrollbar style="height: 850px;"> -->
                    <thead>
                        <tr>
                            <th>#</th>  
                            <th>課程名稱</th>
                            <th class="click" @click="changeType('weeks')">
                                範圍
                                <span class="icon">
                                    <!-- Always display both ascending and descending arrows for weeks -->
                                    <span :class="{'inverse': sortType === 'weeks' && isReverse}">
                                        {{ sortType === 'weeks' && isReverse ? '↓' : '↑' }}
                                    </span>
                                </span>
                            </th>
                            <th class="click" @click="changeType('score')">
                                成績
                                <span class="icon">
                                    <!-- Always display both ascending and descending arrows for score -->
                                    <span :class="{'inverse': sortType === 'score' && isReverse}">
                                        {{ sortType === 'score' && isReverse ? '↓' : '↑' }}
                                    </span>
                                </span>
                            </th>
                            <th>日期</th>
                            <th>答題記錄</th>
                        </tr>
                    </thead>
                    <tbody>
                        <!-- Check if there are any records -->
                        <tr v-if="sortedRecords.length > 0" v-for="(record, index) in sortedRecords" :key="record.anwser_id">
                            <td>{{ index + 1 }}</td>
                            <td>{{ record.class_name }}</td>
                            <td>{{ record.weeks }}</td>
                            <td>{{ record.score }}</td>
                            <td>{{ formatDateTime(record.practice_date) }}</td>
                            <td><EnterOutlineIcon style="width: 25px; cursor: pointer" @click="todetail(record)" /></td>
                        </tr>
                        <!-- Display a message when no records are available -->
                        <tr v-else>
                            <td colspan="6" class="no-data">尚無答題記錄</td>
                        </tr>
                    </tbody>
                <!-- </n-scrollbar> -->
                </n-table>
            </n-flex>
        </n-flex>
    </div>
</template>

<script setup>
import { ref, onMounted, computed, watch, inject } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { EnterOutline as EnterOutlineIcon } from '@vicons/ionicons5';
import { GetPracticeRecordAPI, addRecordAPI } from '@/config/ApiRoutes';

const router = useRouter();
const props = defineProps(['NewPermissions']);
let records = ref([]);
let sortType = ref('score');  // Default sorting by 'id'
let isReverse = ref(false);

// Function to record student activity
function add_record(action) {
    axios.get(addRecordAPI, {
        params: { action: action },
        withCredentials: true,
    }).then(() => {
        console.log("紀錄成功");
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
    add_record('進入練習系統');
    axios.get(GetPracticeRecordAPI, {
        params: { student: props.NewPermissions.name.value },
    }).then((response) => {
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
    const year = d.getFullYear();
    const month = `0${d.getMonth() + 1}`.slice(-2);
    const day = `0${d.getDate()}`.slice(-2);
    return `${year}-${month}-${day}`;
}

// Navigate to the detail page
function todetail(record) {
    // Check if total_score is null or undefined
    //const score = record.total_score !== null && record.total_score !== undefined ? record.total_score : '批改中';
    
    router.push({
        name: 'Detail',
        params: {
            id: props.NewPermissions.name.value,
            practice_id: record.practice_id,
        },
    });
}
</script>

<style scoped>
.table {
    width: 75vw;
    margin-top: 50px;
    max-height: 500px; /* Adjust the height as needed */
    overflow-y: auto; 
}
.table th {
    width: 150px;
    cursor: pointer;
}
.table td {
    width: 150px;
    height: 80px;
}
.no-data {
    text-align: center;
    vertical-align: middle;
    font-size: 20px;
}
</style>
