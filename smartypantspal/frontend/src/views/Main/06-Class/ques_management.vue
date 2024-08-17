<template>

    <n-modal v-model:show="show_quesForm">
        <n-card style="width: 400px;">

            <h2 style="text-align: center; margin-top: 0px">{{ quesForm_eventType }}題目</h2>

            <n-form
                ref="quesForm_ref"
                label-placement="left"
                :label-width="80"
                :model="quesForm_value"
                :rules="quesForm_rules"
                class="form_style"
            >
                <n-scrollbar style="max-height: 80vh;" >
                    <n-form-item label="題目類型" path="question_type" v-if="show_quesFormQuesType">
                        <n-select
                            :options="questionType_options"
                            v-model:value="quesForm_value.question_type"
                            @update:value="questionType_updateAction"
                            class="selectStyle"
                            placeholder="請選擇題目類型"
                        />
                    </n-form-item>

                    <n-form-item label="測驗類型" path="exam_type">
                        <n-select
                            :options="examType_options"
                            v-model:value="quesForm_value.exam_type"
                            class="selectStyle"
                            placeholder="請選擇測驗類型"
                        />
                    </n-form-item>

                    <n-form-item label="難易度" path="degree">
                        <n-select
                            :options="degree_options"
                            v-model:value="quesForm_value.degree"
                            class="selectStyle"
                            placeholder="請選擇難易度"
                        />
                    </n-form-item>

                    <n-form-item label="概念" path="concept_name">
                        <n-select
                            :options="concept_options"
                            v-model:value="quesForm_value.concept_id"
                            class="selectStyle"
                            placeholder="請選擇概念"
                        />
                    </n-form-item>

                    <n-form-item label="題目內容" path="content">
                        <n-input
                            v-model:value="quesForm_value.content"
                            type="textarea"
                            placeholder="請輸入題目內容"
                            :autosize="{minRows: 2}"
                            style="width: calc(100% - 30px);"
                        />
                    </n-form-item>
                    
                    <n-form-item label="選項A" path="option1" v-if="show_quesFormOptions">
                        <n-input
                            v-model:value="quesForm_value.option1"
                            type="textarea"
                            placeholder="請輸入選項內容"
                            :autosize="{minRows: 1}"
                            style="width: calc(100% - 30px);"
                        />
                    </n-form-item>

                    <n-form-item label="選項B" path="option2" v-if="show_quesFormOptions">
                        <n-input
                            v-model:value="quesForm_value.option2"
                            type="textarea"
                            placeholder="請輸入選項內容"
                            :autosize="{minRows: 1}"
                            style="width: calc(100% - 30px);"
                        />
                    </n-form-item>

                    <n-form-item label="選項C" path="option3" v-if="show_quesFormOptions">
                        <n-input
                            v-model:value="quesForm_value.option3"
                            type="textarea"
                            placeholder="請輸入選項內容"
                            :autosize="{minRows: 1}"
                            style="width: calc(100% - 30px);"
                        />
                    </n-form-item>

                    <n-form-item label="選項D" path="option4" v-if="show_quesFormOptions">
                        <n-input
                            v-model:value="quesForm_value.option4"
                            type="textarea"
                            placeholder="請輸入選項內容"
                            :autosize="{minRows: 1}"
                            style="width: calc(100% - 30px);"
                        />
                    </n-form-item>

                    <n-form-item label="答案" path="answer" v-if="show_quesFormAns">
                        <n-select
                            :options="option_options"
                            v-model:value="quesForm_value.answer"
                            class="selectStyle"
                            placeholder="請選擇答案"
                        />
                    </n-form-item>

                    <n-form-item label="解釋" path="explain" v-if="show_quesFormExplain">
                        <n-input
                            v-model:value="quesForm_value.explain"
                            type="textarea"
                            placeholder="請輸入選項內容"
                            :autosize="{minRows: 2 }"
                            style="width: calc(100% - 30px);"
                        />
                    </n-form-item>

                    <n-form-item style="justify-items: center; align-items: center; margin-top: 10px; height: 40px;">
                        <n-button @click="button_submitQuesForm">
                            {{ quesForm_eventType }}
                        </n-button>
                    </n-form-item>

                </n-scrollbar>

                <!-- <n-form-item label="內容" path="content">
                    <n-input v-model:value="quesForm_value.content" placeholder="請輸入題目內容" />
                </n-form-item>

                <n-form-item label="內容" path="content">
                    <n-input v-model:value="quesForm_value.content" placeholder="請輸入題目內容" />
                </n-form-item>

                <n-form-item style="justify-items: center; align-content: center; height: 40px;">
                    <n-button @click="submit_quesForm">
                        {{ quesForm_eventType }}
                    </n-button>
                </n-form-item> -->

            </n-form>

        </n-card>
    </n-modal>








    <div class="actionContainer_style">

        <n-button-group style="margin-right: 20px;">
            <n-button round @click="button_showChoiceQuesTable">
                顯示選擇題
            </n-button>
            <n-button round @click="button_showShortAnsQuesTable">
                顯示簡答題
            </n-button>
        </n-button-group>

        <n-button type="primary" animated @click="button_addQues">
            新增題目
        </n-button>

    </div>



    <n-scrollbar style="max-height: 80vh;" >
        <n-data-table
            :columns="choiceQuesTable_columns"
            :data="choiceQuesTable_data"
            :pagination="{ pageSize: 10 }"
            :bordered="false"
            :rowKey="row => row.question_id"
            @update:checked-row-keys="choiceQues_checkHandler"
            v-if="show_choiceQuesTable"
            class="table_style"
        />

        <n-data-table
            :columns="shortAnsQuesTable_columns"
            :data="shortAnsQuesTable_data"
            :pagination="{ pageSize: 10 }"
            :bordered="false"
            :rowKey="row => row.question_id"
            @update:checked-row-keys="shortAnsQues_checkHandler"
            v-if="show_shortAnsQuesTable"
            class="table_style"
        />

    </n-scrollbar>

</template>

<script setup>

    
    import { NButton, useMessage } from "naive-ui";
    import { onMounted } from 'vue';
    import axios from 'axios';
    import { GetAllQuestionAPI, GetAllConceptAPI, addQuestionAPI, removeQuesAPI, modifyQuesAPI } from'@/config/ApiRoutes';
    import { ElMessage, ElMessageBox } from 'element-plus'
    

    const message = useMessage();

    function create_choiceQuesTable_columns( {modify, remove} ) {
        return [
            { type: 'selection'},
            { title: "題目ID", key: "question_id"},
            { title: "測驗類型", key: "exam_type"},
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

    function create_shortAnsQuesTable_columns( {modify, remove} ) {
        return [
            { type: 'selection'},
            { title: "題目ID", key: "question_id"},
            { title: "測驗類型", key: "exam_type"},
            { title: "概念", key: "concept_name"},
            { title: "難易度", key: "degree"},
            { title: "內容", key: "content"}, 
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

    const choiceQuesTable_columns = create_choiceQuesTable_columns(
        {
            modify(row) {
                button_modifyQues(row);
            },
            remove(row) {
                button_removeQues(row);
            }
        }
    );

    const shortAnsQuesTable_columns = create_shortAnsQuesTable_columns(
        {
            modify(row) {
                button_modifyQues(row);
            },
            remove(row) {
                button_removeQues(row);
            }
        }
    );

    const choiceQues_checkHandler = (rowKeys) => {
        console.log(rowKeys);
        if(rowKeys.length != 0) {
            const keyArray_to_string = rowKeys.join(", ");
            message.info(keyArray_to_string);
        }
    };

    const shortAnsQues_checkHandler = (rowKeys) => {
        console.log(rowKeys);
        if(rowKeys.length != 0) {
            const keyArray_to_string = rowKeys.join(", ");
            message.info(keyArray_to_string);
        }
    };

    const choiceQuesTable_data = ref([]);

    const shortAnsQuesTable_data = ref([]);

    const show_choiceQuesTable = ref(true); // 預設顯示選擇題

    const show_shortAnsQuesTable = ref(false);

    const button_showChoiceQuesTable = () => {

        show_shortAnsQuesTable.value = false;
        show_choiceQuesTable.value = true;

        // 按'顯示選擇題'時把表單類型改成選擇題
        quesForm_value.value.question_type = '選擇題'; 
        show_quesFormOptions.value = true;
        show_quesFormAns.value = true;
        show_quesFormExplain.value = true;
        quesForm_value.value.option1 = null;
        quesForm_value.value.option2 = null;
        quesForm_value.value.option3 = null;
        quesForm_value.value.option4 = null;
        quesForm_value.value.answer = null;
        quesForm_value.value.explain = null;

    };

    const button_showShortAnsQuesTable = () => {

        show_choiceQuesTable.value = false;
        show_shortAnsQuesTable.value = true;
        
        // 按'顯示簡答題'時把表單類型改成簡答題
        quesForm_value.value.question_type = '簡答題'; 
        show_quesFormOptions.value = false;
        show_quesFormAns.value = false;
        show_quesFormExplain.value = false;
        quesForm_value.value.option1 = null;
        quesForm_value.value.option2 = null;
        quesForm_value.value.option3 = null;
        quesForm_value.value.option4 = null;
        quesForm_value.value.answer = null;
        quesForm_value.value.explain = null;

    };

    const get_allQuestion = () => {
        axios.get(GetAllQuestionAPI)
            .then(
                response => {
                    console.log("題目獲取成功!!!!!!");
                    choiceQuesTable_data.value = response.data.choiceQues_array;
                    shortAnsQuesTable_data.value = response.data.shortAnsQues_array;

                    // 捨棄end_time, start_time等欄位
                    // quesTable_data.value = quesTable_data.value.map(item => {
                    //     const { end_time, start_time, use_type, ...rest } = item;
                    //         return rest;
                    // });

                    

                    console.log(choiceQuesTable_data.value);
                    console.log(shortAnsQuesTable_data.value);



                }
            )
            .catch(
                error => {
                    message.error("錯誤!!!!!，題目獲取失敗");
                }
            );
    }

    const get_allConcept = () => {
        axios.get(GetAllConceptAPI)
            .then(
                response => {
                    // 過濾掉'default'概念
                    concept_options.value = response.data
                        .filter(concept => concept.concept_name !== 'default')
                            .map(
                                concept => (
                                    {
                                        value: concept.concept_id,
                                        label: concept.concept_name
                                    }
                                )
                            );

                }
            )
            .catch(
                error => {
                    message.error("錯誤!!!!!，概念獲取失敗");
                }
            )
    }

    onMounted( () => {
        get_allQuestion()
        get_allConcept()
    });

    // const filtered_quesTable_data = ref([]);

    // function quesFilter(course_label) {
    //     filtered_quesTable_data.value = quesTable_data.value.filter(question => question.class_name == course_label);
    //     console.log("filtered!!!!!!!!!!!!!");
    //     console.log(filtered_quesTable_data.value);
    // }

    // function ques_changeCourse(course, option) {
    //     quesFilter(option.label);
    // }

    const button_addQues = () => {

        quesForm_eventType.value = '新增';
        show_quesForm.value = true;
        show_quesFormQuesType.value = true;
        
        // 按新增按紐時清空新增表單的全部欄位(除了題目類型)
        quesForm_value.value.degree = null
        quesForm_value.value.concept_id = null
        quesForm_value.value.exam_type = null
        quesForm_value.value.content = null
        quesForm_value.value.option1 = null
        quesForm_value.value.option2 = null
        quesForm_value.value.option3 = null
        quesForm_value.value.option4 = null
        quesForm_value.value.answer = null
        quesForm_value.value.explain = null

    };

    const button_removeQues = (row) => {
        ElMessageBox.confirm(
            '刪除後無法復原，確定要繼續嗎？',
            '確定要刪除題目嗎？',
            {
                confirmButtonText: '刪除',
                cancelButtonText: '取消',
                type: 'warning',
                center: true,
            }
        )
        .then(
            () => {

                axios.get(
                    removeQuesAPI, {
                        params: {
                            question_id: row.question_id
                        },
                        withCredentials: true,
                    }
                )
                .then(
                    response => {

                        console.log(response);
                        get_allQuestion(); // 刪除成功後重新獲取題目

                        message.success("題目刪除成功！")

                    }
                )
                .catch(
                    error => {
                        message.success("錯誤！題目刪除失敗")
                    }
                )

                

            }
        )
        .catch(
            () => {

                // ElMessage(
                //     {
                //         type: 'info',
                //         message: '取消刪除',
                //     }
                // )

            }
        )
    }

    const button_modifyQues = (row) => {

        quesForm_eventType.value = '修改';
        show_quesForm.value = true;
        show_quesFormQuesType.value = false; // 修改時關閉題目類型選擇
        
        quesForm_value.value.question_id = row.question_id;
        quesForm_value.value.degree = row.degree;
        quesForm_value.value.exam_type = row.exam_type
        quesForm_value.value.content = row.content
        
        
        // 根據row中的concept_name找concept_options中對應的concept
        let concept = concept_options.value.find(concept => concept.label == row.concept_name)

        if(concept) {
            quesForm_value.value.concept_id = concept.value;
        }
        else { // 找不到就填null(因為有可能是default)
            quesForm_value.value.concept_id = null;
        }

        

        console.log(quesForm_value.value);
        

        
        if(row.question_type == '選擇題') {

            quesForm_value.value.answer = row.answer
            quesForm_value.value.explain = row.answer_explain

            // 分割options
            let optionsArray = row.options.split('\n');
            quesForm_value.value.option1 = optionsArray[0].slice(3).trim();
            quesForm_value.value.option2 = optionsArray[1].slice(3).trim();
            quesForm_value.value.option3 = optionsArray[2].slice(3).trim();
            quesForm_value.value.option4 = optionsArray[3].slice(3).trim();
        }


    }


    const show_quesForm = ref(false);

    const quesForm_eventType = ref('');

    const quesForm_ref = ref(null);

    const quesForm_rules = {
        question_type: {
                required: true,
                message: "請輸入題目類型！",
                trigger: "blur"
        },
        exam_type: {
                required: true,
                message: "請輸入測驗類型！",
                trigger: "blur"
        },
        degree: {
                required: true,
                message: "請輸入難易度！",
                trigger: "blur"
        },
        content: {
                required: true,
                message: "請輸入題目內容！",
                trigger: "blur"
        },
        option1: {
                required: true,
                message: "請輸入選項內容！",
                trigger: "blur"
        },
        option2: {
                required: true,
                message: "請輸入選項內容！",
                trigger: "blur"
        },
        option3: {
                required: true,
                message: "請輸入選項內容！",
                trigger: "blur"
        },
        option4: {
                required: true,
                message: "請輸入選項內容！",
                trigger: "blur"
        },
        answer: {
                required: true,
                message: "請輸入答案！",
                trigger: "blur"
        },
        explain: {
                required: true,
                message: "請輸入解釋！",
                trigger: "blur"
        } 
    }

    const quesForm_value = ref(
        {
            question_id: null,
            concept_id: null,
            degree: null,
            question_type: '選擇題', // 表單預設類型為選擇題
            exam_type: null,
            content: null,
            option1: null,
            option2: null,
            option3: null,
            option4: null,
            answer: null,
            explain: null
        }
    );

    const questionType_options = [
        {
            label: '選擇題',
            value: '選擇題'
        },
        {
            label: '簡答題',
            value: '簡答題'
        }
    ];

    const examType_options = [
    {
            label: '測驗',
            value: '測驗'
        },
        {
            label: '練習',
            value: '練習'
        }
    ]

    const degree_options = [
        {
            label: '簡單',
            value: '簡單'
        },
        {
            label: '普通',
            value: '普通'
        },
        {
            label: '困難',
            value: '困難'
        }
    ];

    const option_options = [
        {
            label: 'A',
            value: 'A'
        },
        {
            label: 'B',
            value: 'B'
        },
        {
            label: 'C',
            value: 'C'
        },
        {
            label: 'D',
            value: 'D'
        }
    ]

    const concept_options = ref([]);

    // 預設為選擇題，所以表單中這三個欄位是開啟(顯示)的
    const show_quesFormOptions = ref(true); // A, B, C, D選項
    const show_quesFormAns = ref(true); // 答案
    const show_quesFormExplain = ref(true); // 解釋

    const show_quesFormQuesType = ref(true); // 新增時開啟/修改時關閉 題目類型選擇

    function questionType_updateAction(type) {
        if(type == "選擇題") {
            button_showChoiceQuesTable();
        }
        else if(type == "簡答題") {
            button_showShortAnsQuesTable();
        }
    }

    function button_submitQuesForm(event) {
        event.preventDefault();
        quesForm_ref.value.validate(
            (error) => {
                if(error) {
                    message.error("錯誤! 請確認輸入正確的格式");
                }
                else {
                    if(quesForm_eventType.value == '新增') {
                        
                        show_quesForm.value = false;
                        
                        axios.get(
                            addQuestionAPI, {
                                params: {
                                    question_type: quesForm_value.value.question_type,
                                    degree: quesForm_value.value.degree,
                                    concept_id: quesForm_value.value.concept_id,
                                    exam_type: quesForm_value.value.exam_type,
                                    content: quesForm_value.value.content,
                                    option1: quesForm_value.value.option1,
                                    option2: quesForm_value.value.option2,
                                    option3: quesForm_value.value.option3,
                                    option4: quesForm_value.value.option4,
                                    answer: quesForm_value.value.answer,
                                    explain: quesForm_value.value.explain
                                },
                                withCredentials: true,
                            }
                        )
                        .then(
                            response => {
                                get_allQuestion();   // 成功新增後重新獲取question_lib內容
                                message.success("題目新增成功！")
                            }
                        )
                        .catch(
                            error => {
                                message.error("錯誤！概念新增失敗");
                            }
                        )

                    }
                    else if(quesForm_eventType.value == '修改') {

                        show_quesForm.value = false;

                        axios.get(
                            modifyQuesAPI, {
                                params: {

                                    question_id: quesForm_value.value.question_id,
                                    concept_id: quesForm_value.value.concept_id,
                                    degree: quesForm_value.value.degree,
                                    question_type: quesForm_value.value.question_type,
                                    exam_type: quesForm_value.value.exam_type,
                                    content: quesForm_value.value.content,
                                    option1: quesForm_value.value.option1,
                                    option2: quesForm_value.value.option2,
                                    option3: quesForm_value.value.option3,
                                    option4: quesForm_value.value.option4,
                                    answer: quesForm_value.value.answer,
                                    explain: quesForm_value.value.explain
                                    
                                },
                                withCredentials: true,
                            }
                        )
                        .then(
                            response => {
                                get_allQuestion();   // 成功修改後重新獲取question_lib內容
                                message.success("題目修改成功！")
                            }
                        )
                        .catch(
                            error => {
                                message.error("錯誤!題目修改失敗");
                            }
                        )
                        
                    }
                }
            }
        )
    }





    

    
    

</script>

<style scoped>
    .actionContainer_style {
        /* border: 2px solid yellow; */
        padding: 5px;
        display: flex;
        flex-direction: row;
        margin: 5px;
        align-items: center;
    }
    .selectStyle {
        margin-right: 5px; 
        width: calc(100% - 30px);
    }
    .table_style {
        align-items: center;
        width: 10000px;
        max-width: 95%;
    }
</style>