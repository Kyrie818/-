<template>

    <n-modal v-model:show="show_conceptForm">
        <n-card style="width: 300px;">

            <h2 style="text-align: center; margin-top: 0px">{{ conceptForm_eventType }}概念</h2>

            <n-form
                ref="conceptForm_ref"
                inline
                :label-width="80"
                :model="conceptForm_value"
                :rules="conceptForm_rules"
                class="form_style"
            >
            
                <n-form-item label="概念名稱" path="concept_name">
                    <n-input v-model:value="conceptForm_value.concept_name" placeholder="請輸入概念名稱" />
                </n-form-item>

                <n-form-item>
                    <n-button @click="submit_conceptForm">
                        {{ conceptForm_eventType }}
                    </n-button>
                </n-form-item>

            </n-form>
        </n-card>
    </n-modal>

    <n-scrollbar style="max-height: 80vh;" >
        <div>
            
            <n-grid cols="1 600:3" :x-gap="10" :y-gap="10">

                <n-gi span="2">

                    <n-card>

                        <div class="actionContainer_style">
                            <n-select
                                :options="class_options"
                                @update:value="classType_updateAction"
                                style="width: 200px;"
                            />
                        </div>

                        <n-data-table
                            :data="weekTable_data"
                            :pagination="{ pageSize: 20 }"
                            :bordered="true"
                            :columns="weekTable_columns"
                            class="table_style"
                        />

                    </n-card>
                </n-gi>

                <n-gi span="1">
                    <n-card>

                        <div class="actionContainer_style">
                            <n-button type="primary" animated @click="addConcept">
                                新增概念
                            </n-button>
                        </div>

                        <n-data-table
                            :data="conceptTable_data"
                            :pagination="{ pageSize: 20 }"
                            :bordered="true"
                            :columns="conceptTable_columns"
                            class="table_style"
                        />
                    </n-card>
                </n-gi>

            </n-grid>

        </div>
    </n-scrollbar>

        
        



        

        
        




        






</template>

<script setup>

    import { logDark, NButton, useMessage } from "naive-ui";
    import { onMounted, ref, triggerRef } from 'vue';
    import axios, { Axios } from 'axios';
    import { GetAllConceptAPI, addConceptAPI, removeConceptAPI, modifyConceptAPI, removeConceptOnlyAPI, GetAllClassAPI, GetAllWeekConceptAPI } from'@/config/ApiRoutes';
    import { ElMessage, ElMessageBox } from 'element-plus'
    import { NTag } from 'naive-ui';

    const message = useMessage();

    function create_weekTable_columns( {modify, clearAll} ) {
        return [
            { title: "周次", key: "week"},
            { 
                title: "概念",
                key: "concepts",

                render(row) {
                    const concepts = row.concepts.map(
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
                    return concepts;
                }


            },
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
                                { default: () => "修改概念" }
                            ),
                            h(
                                NButton, {
                                    style: { margin: '5px' },
                                    tertiary: true,
                                    onClick: () => clearAll(row)
                                },
                                { default: () => "清空概念" }
                            )
                        ]
                    );
                }
            }
        ];
    }

    function create_conceptTable_columns( {modify, remove} ) {
        return [
            { title: "概念ID", key: "concept_id"},
            { title: "概念名稱", key: "concept_name" },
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
        ];
    }

    const weekTable_columns = create_weekTable_columns(
        {
            modify(row) {
                message.info('修改 ' + row.week);
            },
            clearAll(row) {
                message.info('清除!!! ');
            }
        }
    );

    const conceptTable_columns = create_conceptTable_columns(
        {
            modify(row) {
                conceptForm_value.value.concept_id = row.concept_id;
                conceptForm_value.value.concept_name = row.concept_name;
                modifyConcept();
            },
            remove(row) {

                ElMessageBox(
                    {
                        title: '確定要刪除嗎',
                        message: '刪除概念會連帶影響使用此概念的所有題目',
                        showCancelButton: true,
                        confirmButtonText: '一併刪除',
                        cancelButtonText: '只刪除概念', // cancel按鈕另作用途(純刪除概念)
                        type: 'warning',
                        center: true,
                        showClose: true, // 右上角的叉叉
                        distinguishCancelAndClose: true,
                        cancelButtonClass: 'popConfirm_cancelButton_style',
                        confirmButtonClass: 'popConfirm_confirmButtonstyle'
                    }
                )
                .then(
                    () => {

                        axios.get(
                            removeConceptAPI, {
                                params: {
                                    concept_id: row.concept_id
                                },
                                withCredentials: true,
                            }
                        )
                        .then(
                            response => {
                                get_allConcept(); // 刪除成功後重新獲取概念
                                message.success("一併刪除成功！")
                            }
                        )
                        .catch(
                            error => {
                                message.success("錯誤！概念刪除失敗")
                            }
                        )

                    }
                )
                .catch(
                    (action) => {
                        if (action === 'cancel') { // cancel按鈕用於純刪除概念

                            axios.get(
                                removeConceptOnlyAPI, {
                                    params: {
                                        concept_id: row.concept_id
                                    },
                                    withCredentials: true,
                                }
                            )
                            .then(
                                response => {
                                    get_allConcept(); // 刪除成功後重新獲取概念
                                    message.success("概念刪除成功")
                                }
                            )
                            .catch(
                                error => {
                                    message.error('錯誤！概念刪除失敗')
                                }
                            )

                        }
                        else {
                            // ElMessage(
                            //     {
                            //         type: 'info',
                            //         message: '取消刪除'
                            //     }
                            // );
                        }
                    }
                );


                


















                
            }
        }
    );

    const weekTable_data = ref([]);

    const conceptTable_data = ref([]);
    
    function get_allConcept() {
        axios.get(GetAllConceptAPI)
            .then(
                response => {
                    // 過濾掉'default'概念
                    conceptTable_data.value = response.data.filter(concept => concept.concept_name !== 'default');
                }
            )
            .catch(
                error => {
                    message.error("錯誤!!!!!，概念獲取失敗");
                }
            )
    }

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
                    message.error("錯誤!!!!!，概念獲取失敗");
                }
            )

    }

    function get_allWeekConcept() {
        axios.get(GetAllWeekConceptAPI)
            .then(
                response => {
                    
                    allWeekConcept.value = response.data
                    console.log(allWeekConcept.value);
                    
                }
            )
            .catch(
                error => {
                    message.error("錯誤!!!!!，概念獲取失敗");
                }
            )
    }

    onMounted(
        () => {

            get_allConcept();
            get_allClass();
            get_allWeekConcept();
            
            // weekTable_data.value = [
            //     {
            //         week: 1,
            //         concepts: ['概念1', '概念2']
            //     },
            //     {
            //         week: 2,
            //         concepts: []
            //     },
            //     {
            //         week: 3,
            //         concepts: ['概念1']
            //     }
            // ]
            

            














        }
    );
    
    const show_conceptForm = ref(false);

    const addConcept = () => {
        conceptForm_eventType.value = '新增';
        conceptForm_value.value.concept_name = '';
        show_conceptForm.value = true;
    }

    const modifyConcept = () => {
        conceptForm_eventType.value = '修改';
        show_conceptForm.value = true;
    }

    const conceptForm_value = ref(
        {
            concept_id: 0,
            concept_name: ""
        }
    );

    const conceptForm_ref = ref(null);

    const conceptForm_rules = {
        concept_name: [
            {
                required: true,
                message: "請輸入概念名稱！",
                trigger: "blur"
            },
            {
                validator: (rules, value) => {
                    const isDuplicate = conceptTable_data.value.some(
                        (concept) => concept.concept_name == value
                    )
                    if(isDuplicate) {
                        return new Error("概念名稱重複！");
                    }
                    else {
                        return true;
                    }
                },
                trigger: "blur"
            }
        ]
    }

    const conceptForm_eventType = ref('');










    function submit_conceptForm(event) {
        event.preventDefault();
        conceptForm_ref.value.validate(
            (error) => {
                if(error) {
                    message.error("錯誤! 請確認輸入正確的格式");
                }
                else {

                    if(conceptForm_eventType.value == '新增') {
                        
                        show_conceptForm.value = false;

                        axios.get(
                            addConceptAPI, {
                                params: {
                                    concept_name: conceptForm_value.value.concept_name
                                },
                                withCredentials: true,
                            }
                        )
                        .then(
                            response => {
                                get_allConcept();   // 成功新增後重新獲取concept_lib內容
                                message.success("概念新增成功！")
                            }
                        )
                        .catch(
                            error => {
                                message.error("錯誤!概念新增失敗");
                            }
                        )
                        
                    }
                    else if(conceptForm_eventType.value == '修改') {

                        show_conceptForm.value = false;

                        axios.get(
                            modifyConceptAPI, {
                                params: {
                                    concept_id: conceptForm_value.value.concept_id,
                                    concept_name: conceptForm_value.value.concept_name
                                },
                                withCredentials: true,
                            }
                        )
                        .then(
                            response => {
                                get_allConcept();   // 成功修改後重新獲取concept_lib內容
                                message.success("概念修改成功！")
                            }
                        )
                        .catch(
                            error => {
                                message.error("錯誤!概念修改失敗");
                            }
                        )
                        
                    }
                    
                }
            }
        );
    }

    const class_options = ref([]);

    const allWeekConcept = ref(null);

    function classType_updateAction(class_id) {
        weekTable_data.value = allWeekConcept.value.find(item => item.class_id == class_id).weekTable_data;
        
    }









</script>

<style >
    .table_style {
        align-items: center;
        width: 100%;
    }
    .actionContainer_style {
        /* border: 2px solid yellow; */
        padding: 5px;
        display: flex;
        flex-direction: row;
        margin: 5px;
        align-items: center;
        justify-content: center;
    }
    .form_style {
        align-items: center; /* 垂直置中 */
        justify-content: center; /* 水平置中 */
    }



    .test1 {
        width: 90%;
        /* display: flex;
        align-items: center;
        justify-content: center; */
        border: 2px solid yellow;
    }
    .test2 {

        border: 5px solid red;
        
        
    }


    

     
    .popConfirm_cancelButton_style {
        background-color: rgb(0, 255, 119);
        color: rgb(255, 255, 255);
        border-color: rgb(0, 255, 119);
    }

    .popConfirm_confirmButtonstyle {
        background-color: rgb(255, 98, 0);
        color: rgb(255, 255, 255);
        border-color: rgb(255, 98, 0)
    }









</style>