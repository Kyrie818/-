<template>

    <div class="actionContainer_style" :style="{ fontSize: fontSize + 'px' }">

        <!-- 課程選擇 -->
        <n-select
            :options="class_options"
            v-model:value="selectedClass"
            class="selectStyle"
            @update:value="class_updateAction"
        />

    </div>

    <n-data-table
        :columns="recordTable_columns"
        :data="recordTable_data"
        :bordered="false"
        :style="{ fontSize: fontSize + 'px' }"
        class="table_style"
        :max-height="500"
    />
</template>

<script setup>

    import { GetAllRecordAPI, GetAllClassAPI, GetRecordByClassidAPI } from'@/config/ApiRoutes';
    import axios from 'axios';
    import { useMessage } from "naive-ui";
    import { ref } from 'vue';

    const message = useMessage();

    function create_recordTable_columns() {
        return [
            { title: "日期", key: "record_date", align: "center"},
            { title: "時間", key: "record_time", align: "center"},
            { title: "使用者", key: "username", align: "center"},
            { title: "行為", key: "record_action", align: "center"}
        ]
    }

    const recordTable_columns = create_recordTable_columns();
    const recordTable_data = ref([]);

    const class_options = ref([]);
    const selectedClass = ref(1);

    function get_allClass() {
        axios.get(GetAllClassAPI)
            .then(
                response => {
                    class_options.value = response.data
                        .map(
                            course => (
                                {
                                    value: course.class_id,
                                    label: course.class_name
                                }
                            )
                        );
                }
            )
            .catch(
                error => {
                    message.error("錯誤!!!!!，課程獲取失敗");
                }
            )
    }

    function get_recordByClassid(class_id) {
        axios.get(
            GetRecordByClassidAPI,
            {
                params: { class_id: class_id }
            }
        )
        .then(
            response => {
                recordTable_data.value = response.data;
            }
        )
        .catch(
            error => {
                message.error("錯誤!!!!!，紀錄獲取失敗");
            }
        );
    }

    function class_updateAction(class_id) {
        get_recordByClassid(class_id);
    }
    







    const fontSize = inject('fontSize');
    watch(fontSize, (newSize) => {
        document.documentElement.style.setProperty('--global-font-size', `${newSize}px`);
    });
    // Set up event listeners and DOM manipulations on component mount
    onMounted(() => {

        // get_allRecord();
        get_recordByClassid(1);
        get_allClass();


        
        document.documentElement.style.setProperty('--global-font-size', `${fontSize.value}px`);
    });

</script>

<style scoped>
    .table_style {
        align-items: center;
        width: 70%;
    }
    :root {
        --global-font-size: 16px;
    }
    .n-data-table{
        font-size: var(--global-font-size);
    }
    .selectStyle {
        margin-right: 5px; 
        margin-bottom: 5px;
        width: 200px;   
        max-width: 90%;
    }
</style>