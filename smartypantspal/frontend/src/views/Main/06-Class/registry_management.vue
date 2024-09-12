<template>

    <n-modal v-model:show="show_registryForm_exportXLSX" :style="{ fontSize: fontSize + 'px' }">
        <n-card style="width: 300px;">
            <n-flex vertical>

                <h2 style="text-align: center; margin-top: 0px">註冊表匯入</h2>
            
                <n-data-table
                    :columns="registryForm_exportXLSX_columns"
                    :data="registryForm_exportXLSX_data"
                    :rowKey="row => row.key"
                    v-model:checked-row-keys="registryForm_exportXLSX_value.selectedUser"

                    :bordered="true"
                    :style="{ fontSize: fontSize + 'px', width: '100%' }"
                    :width=100
                    :max-height="250"
                    virtual-scroll
                    class="table_style"
                />

                <n-card style="justify-items: center; align-items: center; border: none;">
                    <n-button @click="button_submit_registryForm_exportXLSX">
                        匯入
                    </n-button>
                </n-card>

            </n-flex>
        </n-card>
    </n-modal>

    

    <div class="actionContainer_style" :style="{ fontSize: fontSize + 'px' }">
        <n-button-group v-if="show_quesTypeButtonGroup">

            <!-- 上傳按鈕 -->
            <n-upload
                @change="handleUploadChange"
                style="margin-right: 5px;"
                :show-file-list="true"
                accept=".xlsx"
            >
                <n-button>上傳註冊表</n-button>
            </n-upload>

            <!-- 新增按鈕 -->
            <n-button type="primary" animated @click="button_addQues">
                新增學號
            </n-button>

        </n-button-group>
    </div>
    
    <n-data-table
        :columns="registryTable_columns"
        :data="registryTable_data"
        :bordered="false"
        :rowKey="row => row.registry_id"
        :style="{ fontSize: fontSize + 'px' }"
        class="table_style"
        :max-height="500"
    />
    
</template>

<script setup>

    import { GetAllRegistryAPI, addUserToRegistry } from '@/config/ApiRoutes';
    import axios from 'axios';
    import { useMessage } from "naive-ui";
    import * as XLSX from 'xlsx';

    const message = useMessage();

    function create_recordTable_columns() {
        return [
            { type: 'selection'},
            { title: "學號", key: "username", align: "center"}
        ]
    }

    const registryTable_columns = create_recordTable_columns();
    const registryTable_data = ref();

    function get_allRegistry() {
        axios.get(GetAllRegistryAPI)
            .then(
                response => {
                    
                    registryTable_data.value = response.data;

                }
            )
            .catch(
                error => {
                    message.error("錯誤!!!!!，註冊表獲取失敗");
                }
            );
    }

    const show_quesTypeButtonGroup = ref(true);

    // 上傳按鈕handler
    const handleUploadChange = ( { file, fileList } ) => {

        const fileType = file.name.split('.').pop(); // 取得文件副檔名
        const reader = new FileReader();

        // 若匯入檔案為.xlsx
        if(fileType === 'xlsx') {

            reader.readAsArrayBuffer(file.file); // 讀取為陣列形式

            reader.onload = (event) => {

                const content = event.target.result;
                const workbook = XLSX.read(content, { type: 'array' });
                
                importXLSX(workbook) // 檔案讀取完後呼叫importXLSX匯入XLSX檔
            };

        }
        else {
            message.error('錯誤！請上傳正確的檔案類型')
        }

        fileList.splice(0, fileList.length); // 清空fileList

    };








    const show_registryForm_exportXLSX = ref(false);
    const registryForm_exportXLSX_columns = ref();
    const registryForm_exportXLSX_data = ref();
    const registryForm_exportXLSX_value = ref(
        {
            selectedUser: []
        }
    );

    function importXLSX(workbook) {

        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // 將工作表轉為 JSON 格式
        const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });  // header: 1 表示資料的第一列作為標題列

        function create_registryForm_importXLSX() {
            return [
                { type: 'selection'},
                { title: "學號", key: "username", align: "center"},
            ]
        }

        // 處理資料
        const formattedData = rows.slice(1).map(    // slice(1)的意思是去掉標題列，只返回後面的資料
            (row, index) => (
                {
                    key: index + 1,             // 自增 key
                    username: row[0],          // 學號
                }
            )
        );
        
        registryForm_exportXLSX_columns.value = create_registryForm_importXLSX();
        registryForm_exportXLSX_data.value = formattedData;
        show_registryForm_exportXLSX.value = true;
        
        // 預設為全部勾選
        registryForm_exportXLSX_value.value.selectedUser = formattedData.map(item => item.key);
        
    }

    function button_submit_registryForm_exportXLSX() {

        // 過濾勾選之使用者
        // 並且把過濾結果先轉為JSON格式再回傳
        const selected_user = JSON.parse(
            JSON.stringify(
                registryForm_exportXLSX_data.value.filter(
                    item => registryForm_exportXLSX_value.value.selectedUser.includes(item.key)
                )
            ) 
        );

        add_user_toRegistry(selected_user);

    }

    function add_user_toRegistry(selected_user) {


        console.log(selected_user);
        console.log(registryForm_exportXLSX_data.values);
        
        // 呼叫addQuestionAPI寫入處理完的題目資料
        axios.post(
            addQuestionByCsvAPI, {
                params: {

                    question_type: question_type,
                    selected_questions: selected_questions

                },
                withCredentials: true,
            }
        )
        .then(
            response => {
                get_allRegistry();   // 成功新增後重新獲取registry_lib內容
                show_registryForm_exportXLSX.value = false;
                message.success("匯入成功！")
            }
        )
        .catch(
            error => {
                message.error("錯誤！匯入失敗");
            }
        )




    }
















    const fontSize = inject('fontSize');
    watch(
        fontSize, (newSize) => {
            document.documentElement.style.setProperty('--global-font-size', `${newSize}px`);
        }
    );
    // Set up event listeners and DOM manipulations on component mount
    onMounted(
        () => {

            get_allRegistry();


            
            document.documentElement.style.setProperty('--global-font-size', `${fontSize.value}px`);
        }
    );

</script>

<style scoped>

    .table_style {
        align-items: center;
        width: 50%;
    }
    :root {
        --global-font-size: 16px;
    }
    .n-data-table{
        font-size: var(--global-font-size);
    }

</style>