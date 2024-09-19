// This page is used to display students' answer records. When the page is loaded, the student's answer record data is obtained by calling the API.

<template>
    <div class="Main" style="height: 91vh" :style="{ fontSize: fontSize + 'px' }">
        <!-- <n-scrollbar style="flex: 1;"> -->
        <n-flex style="height: 91vh" justify="space-around" size="large">
            <n-flex vertical>
                <!-- <n-select 
                    v-model:value="selectedSort" 
                    :options="sortOptions" 
                    style=" width: 180px;  margin-top: 30px;"
                    @update:value="updateSort"
                /> -->
                <!-- <n-pagination 
                    v-model:page="currentPage" 
                    :page-count="pageCount" 
                    :page-size="pageSize" 
                    @update:page="handlePageChange"
                /> -->
                <!-- Table to display records -->
                <n-table class="table" striped :data="records" :sort="sort" @sort-change="handleSortChange" style="table-layout:fixed">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>課程名稱</th>
                            <th>範圍</th>
                            <th>成績</th>
                            <th>日期</th>
                            <th>答題記錄</th>
                        </tr>
                    </thead>
                    <tbody>
                        <!-- Check if there are any records -->
                        <tr v-if="records.length > 0" v-for="(record, index) in records" :key="record.anwser_id">
                            <td>{{ index + 1 }}</td>
                            <td>{{ record.class_name }}</td>
                            <td>{{ record.weeks }}</td>
                            <!-- <td>{{ record.total_score !== null && record.total_score !== undefined ? record.total_score : '批改中' }}</td> -->
                            <td>{{ record.score }}</td>
                            <td>{{ formatDateTime(record.practice_date) }}</td>
                            <td><EnterOutlineIcon style="width: 25px; cursor: pointer" @click="todetail(record)" /></td>
                            <!-- Icon that users can click to view the details of the record. -->
                        </tr>
                        <!-- Display a message when no records are available -->
                        <tr v-else>
                            <td colspan="6" class="no-data">尚無答題記錄</td>
                        </tr>
                    </tbody>
                </n-table>
            </n-flex>
        </n-flex>
        <!-- </n-scrollbar> -->
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { EnterOutline as EnterOutlineIcon } from '@vicons/ionicons5';
import { CatchStudentTableAPI, addRecordAPI, GetPracticeRecordAPI } from '@/config/ApiRoutes';

const router = useRouter();
const props = defineProps(['NewPermissions']);
let records = ref([]);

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

const fontSize = inject('fontSize');

watch(fontSize, (newSize) => {
    document.documentElement.style.setProperty('--global-font-size', `${newSize}px`);
});

// Fetch records when the component is mounted
onMounted(() => {

    // 紀錄進入練習系統行為
    add_record('進入練習系統');

    document.documentElement.style.setProperty('--global-font-size', `${fontSize.value}px`);
    axios.get(GetPracticeRecordAPI, {
        params: {
            student: props.NewPermissions.name.value, // Assuming student is a reactive reference
        },
    }).then((response) => {
        console.log(response);
        records.value = response.data;
    }).catch((error) => {
        console.log(error);
        message.error('處理過程發生錯誤:作答紀錄獲取失敗');
    });
});

function formatDateTime(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = `0${d.getMonth() + 1}`.slice(-2);
    const day = `0${d.getDate()}`.slice(-2);
    return `${year}-${month}-${day}`;
}

const selectedSort = ref('class');
const sortOptions = ref([
    { label: '依課程名稱排序', value: 'class' },
    { label: '依範圍排序', value: 'session_range' },
    { label: '依成績排序', value: 'total_score' },
    { label: '依日期排序', value: 'anwser_date' }
]);

function updateSort(value) {
    if (sort.value.column === value) {
        sort.value.order = sort.value.order === 'asc' ? 'desc' : 'asc';
    } else {
        sort.value.column = value;
        sort.value.order = 'asc';
    }
}
const sortedRecords = computed(() => {
    const { column, order } = sort.value;
    if (!column) return records.value;
    return [...records.value].sort((a, b) => {
        const aValue = a[column];
        const bValue = b[column];
        if (aValue < bValue) return order === 'asc' ? -1 : 1;
        if (aValue > bValue) return order === 'asc' ? 1 : -1;
        return 0;
    });
});

// Function to navigate to the detail page
function todetail(record) {
    // Check if total_score is null or undefined
    const score = record.total_score !== null && record.total_score !== undefined ? record.total_score : '批改中';

    router.push({
        name: 'Detail',
        params: {
            id: props.NewPermissions.name.value,
            class: record.class, // subject
            sessionRange: record.session_range, // Range
            score: score, // Use processed scores
        },
    });
}
</script>

<style scoped>
.table {
    /* height: 800px; */
    width: 75vw;
    /* min-height: 500px; */
    margin-top: 50px;
}
.table th {
    width: 150px;
}
.table td{
    width: 150px;
    height: 80px;
}
.no-data {
    text-align: center;
    /* vertical center */
    vertical-align: middle;
    font-size: 20px;
}
.n-button,.n-flex, .n-table, .n-tag, :deep().n-base-selection {
    font-size: var(--global-font-size);
}
/* @media (max-width: 1180px) {
    .table {
        width: 200%;
        overflow-x: auto;
    }
    .n-flex {
        flex-direction: column;
        align-items: center;
    }
}
@media screen and (min-resolution: 2dppx) {
    .table {
        width: 80%;
        font-size: 1.2rem; 
    }
} */
</style>
