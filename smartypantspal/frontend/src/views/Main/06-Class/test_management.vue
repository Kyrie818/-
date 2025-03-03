<template>

    <!-- 新增測驗表單 -->
    <n-modal v-model:show="show_examForm">
        <n-card style="width: 250px;">
            <n-flex vertical align="center">

                <h2 style="text-align: center; margin: 0px">新增測驗</h2>

                <n-form
                    ref="examForm_ref"
                    :model="examForm_value"
                    :rules="examForm_rules"

                >

                    <n-form-item label="週次" path="week">
                        <n-select
                            :options="week_options"
                            v-model:value="examForm_value.week"
                            
                            placeholder="請選擇週次"
                            class="selectStyle"
                        />
                    </n-form-item>

                    <n-form-item label="開始時間" path="start_time">
                        <n-date-picker
                            v-model:value="examForm_value.start_time"
                            type="datetime"
                            clearable
                            placeholder="請選擇日期與時間"
                        />
                    </n-form-item>

                    <n-form-item label="結束時間" path="end_time">
                        <n-date-picker
                            v-model:value="examForm_value.end_time"
                            type="datetime"
                            clearable
                            placeholder="請選擇日期與時間"
                        />
                    </n-form-item>

                </n-form>

                <n-form-item style="display: flex; justify-content: center; height: 40px;">
                    <n-button @click="button_submitExamForm" >
                        確認
                    </n-button>
                </n-form-item>

            </n-flex>
        </n-card>
    </n-modal>

    <!-- 修改測驗題目表單 -->
    <n-modal v-model:show="show_modifyExamQuesForm">
        <n-card style="width: 1000px;">
            <n-flex vertical>

                <h2 style="text-align: center; margin-top: 0px">修改測驗題目</h2>
            
                <n-data-table
                    :columns="modifyExamQuesForm_columns"
                    :data="modifyExamQuesForm_data"
                    v-model:checked-row-keys="modifyExamQuesForm_value.selectedQues"
                    :rowKey="row => row.question_id"

                    :single-line="false"
                    :single-column="true"
                    :max-height="250"
                    virtual-scroll
                    class="table_style"
                    :style="{ width: '100%' }"
                >
                    <template #empty>
                        <div style="text-align: center;">
                            😱 所選週次沒有題目，請至概念管理確認該週有概念且所對概念有綁定題目！
                        </div>
                    </template>
                </n-data-table>

                <n-card style="justify-items: center; align-items: center; border: none;">
                    <n-button @click="button_submitModifyExamQuesForm" :disabled="modifyExamQuesForm_submitButton_isDisable">
                        修改
                    </n-button>
                </n-card>

            </n-flex>
        </n-card>
    </n-modal>

    <div class="actionContainer_style">

        <!-- 課程選擇 -->
        <n-select
            :options="class_options"
            v-model:value="examForm_value.class_id"
            @update:value="classsOption_updateAction"

            class="selectStyle"
        />

        <!-- 新增測驗按鈕 -->
        <n-button type="primary" animated @click="button_addExam">
            新增測驗
        </n-button>

    </div>
    
    <n-data-table
        :columns="examTable_columns"
        :data="examTable_data"
        
        class="table_style"
    />








</template>

<script setup>

    import { ref } from "vue";
    import { getExamByClassId, getAllClass, addExam, removeExamByExamId, getAllQuestionByClassIdAndWeek, modifyExamQues, getQestionIDsByExamID, modifyExamStartTime } from "./classAPI";
    import { NButton, useMessage, useDialog, NTag, NEllipsis } from "naive-ui";

    const message = useMessage();
    const dialog = useDialog();

    function create_examTable_columns( {startExam, modifyQuestion, remove} ) {
        return [
            {
                title: "週次",
                key: "week",
                align: "center"
            },
            {
                title: "開始時間",
                key: "start_time",
                align: "center"
            },
            {
                title: "結束時間",
                key: "end_time",
                align: "center"
            },
            {
                title: "功能",
                key: "actions",
                align: "center",
                
                render(row) {
                    return h(
                        'div', [
                            h(
                                NButton, {
                                    style: { margin: '5px'},
                                    tertiary: true,
                                    onClick: () => startExam(row)
                                }, 
                                { default: () => "開始測驗" }
                            ),
                            h(
                                NButton, {
                                    style: { margin: '5px'},
                                    tertiary: true,
                                    onClick: () => modifyQuestion(row)
                                }, 
                                { default: () => "修改題目" }
                            ),
                            h(
                                NButton, {
                                    style: { margin: '5px'},
                                    tertiary: true,
                                    onClick: () => remove(row)
                                },
                                { default: () => "刪除" }
                            )
                        ]
                    );
                }
            }
        ];
    }

    const show_modifyExamQuesForm = ref(false);
    
    const examTable_columns = create_examTable_columns(
        {
            startExam(row) {
                button_startExam(row.exam_id);
            },
            modifyQuestion(row) {
                button_modifyExamQuesForm(examForm_value.value.class_id, row.week, row.exam_id);
            },
            remove(row) {
                remove_exam(row.exam_id);
            }
        }
    );

    async function button_startExam(exam_id) {

        const timestamp = new Date().getTime(); // 獲取現在時間
        const formattedTime = new Date(Number(timestamp)).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' });
        const dialogContent = "測驗將於 " + formattedTime + " 開始"

        dialog.warning(
            {
                title: "確認要開始測驗？",
                content: dialogContent,
                positiveText: "確認",
                negativeText: "取消",
                
                onPositiveClick: async() => {

                    // 呼叫 API 將 start_time 修改為現在時間
                    const modifyResult = await modifyExamStartTime(exam_id, timestamp);

                    if(modifyResult == '開始時間修改成功') {
                        
                        message.success(modifyResult);

                        // 重新獲取測驗
                        examTable_data.value = await getExamByClassId(examForm_value.value.class_id);

                    }
                }
            }
        );
        
    }

    async function button_modifyExamQuesForm(class_id, week, exam_id) {

        // 設定該測驗原本已勾選的題目
        modifyExamQuesForm_value.value.selectedQues = await getQestionIDsByExamID(exam_id)
        // 顯示修改測驗題目表單
        show_modifyExamQuesForm.value = true;
        // 獲取該課程該週所有簡答題供使用者選擇
        modifyExamQuesForm_data.value = await getAllQuestionByClassIdAndWeek(class_id, week);
        // 設定修改測驗題目表單之 exam_id
        modifyExamQuesForm_value.value.exam_id = exam_id;

    }

    function remove_exam(exam_id) {
        dialog.warning(
            {
                title: "確定要刪除此測驗嗎？",
                content: "清除後無法復原，確定要繼續嗎？",
                positiveText: "確認",
                negativeText: "取消",
                
                onPositiveClick: async() => {

                    // 呼叫API刪除測驗
                    const removeResult = await removeExamByExamId(exam_id);

                    if(removeResult == '測驗刪除成功') {
                        
                        message.success(removeResult);

                        // 重新獲取測驗
                        examTable_data.value = await getExamByClassId(examForm_value.value.class_id);

                    }
                }
            }
        );
    }

    const examTable_data = ref();

    const class_options = ref();

    // 取得 n-select 的 data
    async function get_classSelectData() {

        const allClass = await getAllClass();

        return allClass.map(
            course => (
                {
                    value: course.class_id,
                    label: course.class_name
                }
            )
        );

    }

    const examForm_value = ref(
        {
            class_id: 1, // 預設課程為class_id = 1的課程
            week: null,
            start_time: null,
            end_time: null
        }
    )

    const show_examForm = ref(false);

    function button_addExam() {
        show_examForm.value = true;
    }

    const examForm_rules = {
        week: [
            {
                validator: (rules, value) => {

                    if (!value) {
                        return new Error("請選擇週次！");
                    }

                    const isDuplicate = examTable_data.value.some(
                        (exam) => exam.week == value
                    )
                    if(isDuplicate) {
                        return new Error("此週次已有測驗！");
                    }
                    else {
                        return true;
                    }
                },
                trigger: "blur"
            }
        ],
        start_time: [
            {
                validator: (rules, value) => {
                    if (!value) {
                        return new Error("開始時間不能為空！");
                    }
                    return true;
                },
                trigger: "blur",
            },
        ],
        end_time: [
            {
                validator: (rules, value) => {
                    if (!value) {
                        return new Error("結束時間不能為空！");
                    }
                    return true;
                },
                trigger: "blur",
            },
        ]
    }

    function button_submitExamForm() {
        examForm_ref.value.validate(
            async(error) => {
                if(error) {
                    message.error("錯誤! 請確認輸入正確的格式");
                }
                else {

                    // 通過 rule 檢查後寫入測驗
                    const addResult = await addExam(examForm_value.value);

                    if(addResult == '測驗寫入成功') {

                        message.success(addResult);
                        show_examForm.value = false;

                        // 重新獲取測驗
                        examTable_data.value = await getExamByClassId(examForm_value.value.class_id);

                        // 清空 examForm 表單除了 class_id 以外的所有欄位
                        Object.keys(examForm_value.value).forEach(
                            key => {
                                if (key !== 'class_id') {
                                    examForm_value.value[key] = null;
                                }
                            }
                        );
                        
                    }

                }
            }
        );
    }

    const examForm_ref = ref();

    const week_options = ref(
        Array.from(
            { length: 18 },
            (_, i) => (
                {
                    value: i + 1,
                    label: `第 ${i + 1} 週`
                }
            )
        )
    )

    async function classsOption_updateAction(class_id) {
        examTable_data.value = await getExamByClassId(class_id);
    }

    const modifyExamQuesForm_value = ref(
        {
            exam_id: null,
            selectedQues: []
        }
    )
    
    function create_modifyExamQuesForm_columns() {
        return [
            { type: 'selection'},
            {
                title: "概念",
                key: "concept_names",
                align: "center",

                render(row) {
                    const concept_names = row.concept_names.map(
                        concept => {
                            return h(
                                NTag,
                                {
                                    style: { marginRight: "6px" },
                                    type: "info",
                                    bordered: false
                                },
                                {
                                    default: () => concept
                                }
                            );
                        }
                    );
                    return concept_names;
                }
                
            },
            { title: "類型", key: "exam_type", align: "center", width: 90},
            { 
                title: "題目內容",
                key: "content",
                align: "center",
                render(row) {
                    return h(NEllipsis, { expandTrigger: 'click', lineClamp: 1 }, () => row.content);
                }
            },
            { 
                title: "答案",
                key: "answer",
                align: "center",
                render(row) {
                    return h(NEllipsis, { expandTrigger: 'click', lineClamp: 1 }, () => row.answer);
                }
            }
        ];
    }

    const modifyExamQuesForm_columns = create_modifyExamQuesForm_columns();

    const modifyExamQuesForm_data = ref([])

    async function button_submitModifyExamQuesForm() {

        // 呼叫 API 將所選題目設定到該測驗中
        const result = await modifyExamQues(modifyExamQuesForm_value.value);
        if(result == '題目設定成功') {
            message.success(result);
        }
        
        show_modifyExamQuesForm.value = false;
        
    }

    const modifyExamQuesForm_submitButton_isDisable = computed(
        () => Boolean(modifyExamQuesForm_data.value.length === 0)
    );



    















    onMounted(
        async() => {


            
            examTable_data.value = await getExamByClassId(1);
            class_options.value = await get_classSelectData();



            
            
            // console.log(new Date().toLocaleString("zh-TW", { timeZone: "Asia/Taipei" }));


            
            



        }
    )
    
</script>

<style scoped>

    .actionContainer_style {
        display: flex;
        margin: 5px;
        width: 90%;
        justify-content: space-between;
    }

    .table_style {
        width: 90%;
    }

    .selectStyle {
        width: 150px;   
    }



</style>