<template>
    <div class="actionContainer_style">
        <n-select @update:value="ques_changeCourse" :options="course_options" class="selectStyle"/>
        <n-button type="primary" animated @click="addQues">
            新增題目
        </n-button>
    </div>
    <n-data-table
        :columns="quesTable_columns"
        :data="filtered_quesTable_data"
        :pagination="{ pageSize: 3 }"
        :bordered="false"
        :rowKey="row => row.question_id"
        @update:checked-row-keys="ques_checkHandler"
        class="table_style"
    />
</template>

<script setup>

    
    import { NButton, useMessage } from "naive-ui";

    const message = useMessage();

    const course_options = [
        {
            label: "電腦視覺",
            value: "1",
            disabled: false
        },
        {
            label: "自然語言處理",
            value: "2",
            disabled: false
        }
    ];

    function create_quesTable_columns( {modify, remove} ) {
        return [
            { type: 'selection'},
            { title: "題目ID", key: "question_id"},
            { title: "課程", key: "class_name"},
            { title: "概念", key: "concept_name"},
            { title: "難易度", key: "degree"},
            { title: "內容", key: "content"}, 
            { title: "選項", key: "options"},
            { title: "答案", key: "answer"},
            { title: "解釋", key: "answer_explain"},
            {
                title: "功能",
                key: "actions",
                render(row) {
                    return h(
                        'div', [
                            h(
                                NButton, {
                                    style: { margin: '5px' },
                                    tertiary: true,
                                    onClick: () => modify(row)
                                },
                                { default: () => "修改" }
                            ),
                            h(
                                NButton, {
                                    style: { margin: '5px' },
                                    tertiary: true,
                                    onClick: () => remove(row)
                                },
                                { default: () => "刪除" }
                            )
                        ]
                    );
                }
            }
        ]
    }

    const quesTable_columns = create_quesTable_columns({
        modify(row) {
            message.info('修改 ' + row.question_id);
        },
        remove(row) {
            message.info('刪除 ' + row.question_id);
        }
    });

    const quesTable_data = ref([]);

    const filtered_quesTable_data = ref([]);

    function quesFilter(course_label) {
        filtered_quesTable_data.value = quesTable_data.value.filter(question => question.class_name == course_label);
        console.log("filtered!!!!!!!!!!!!!");
        console.log(filtered_quesTable_data.value);
    }

    function ques_changeCourse(course, option) {
        quesFilter(option.label);
    }

    const addQues = () => {
        message.info('新增題目!!!!!!');
    };

    const ques_checkHandler = (rowKeys) => {
        console.log(rowKeys);
        if(rowKeys.length != 0) {
            const keyArray_to_string = rowKeys.join(", ");
            message.info(keyArray_to_string);
        }
    };



    import { onMounted } from 'vue';
    import axios from 'axios';
    import { GetAllQuestionAPI } from'@/config/ApiRoutes';

    
    onMounted( () => {
        axios.get(GetAllQuestionAPI)
            .then(
                response => {
                    console.log("題目獲取成功!!!!!!");
                    quesTable_data.value = response.data;


                    // 捨棄end_time, start_time等欄位
                    // quesTable_data.value = quesTable_data.value.map(item => {
                    //     const { end_time, start_time, use_type, ...rest } = item;
                    //         return rest;
                    // });

                    



                    console.log(quesTable_data.value);



                }
            )
            .catch(
                error => {
                    message.error("錯誤!!!!!，題目獲取失敗");
                }
            );
    });
    

</script>

<style scoped>
    .actionContainer_style {
        border: 2px solid yellow;
        padding: 5px;
        display: flex;
        flex-direction: row;
        margin: 5px;
        align-items: center;
    }
    .selectStyle {
        margin-right: 5px; 
        width: 200px;   
        max-width: 90%;
    }
    .table_style {
        align-items: center;
        width: 10000px;
        max-width: 95%;
    }
</style>