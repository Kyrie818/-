<template>
    <n-upload
        @change="fileUploadHandler"
        :show-file-list="false"
        :disabled="upload_isDisable"
        class="upload_style"
    >
        <n-upload-dragger>
            <n-text style="font-size: 20px">
                📂 檔案上傳
            </n-text>
        </n-upload-dragger>
    </n-upload>
    
    <n-data-table
        :columns="materialTable_columns"
        :data="materialTable_data"
        
        class="table_style"
    />
    <!-- 新增教材表單 -->
    <n-modal v-model:show="show_materialForm">
        <n-card style="width: 300px;">
            <n-flex vertical>
                
                <h2 style="text-align: center; margin-top: 0px">新增教材</h2>
                <n-form
                    ref="materialForm_ref"
                    class="form_style"
                >
                
                    <n-form-item label="教材名稱" path="material_name">
                        <n-input v-model:value="materialForm_value.material_name" placeholder="請輸入教材名稱" />
                    </n-form-item>
                    <n-data-table
                        :columns="materialFormConcepts_columns"
                        :data="materialFormConcepts_data"
                        :rowKey="row => row.concept"
                        v-model:checked-row-keys="materialForm_value.selectedConcept"
                        
                        :max-height="250"
                    />




                    <n-form-item style="display: flex; justify-content: center; height: 40px; padding-top: 10px;">
                        <n-button @click="submit_materialForm" >
                            確認
                        </n-button>
                    </n-form-item>
                </n-form>

            </n-flex>
            
        </n-card>
    </n-modal>
    
</template>
<script setup>

    import { h, ref } from "vue";
    import { NButton, NInput, useMessage } from "naive-ui";
    import { getDocument } from "pdfjs-dist";
    import { GlobalWorkerOptions } from "pdfjs-dist";
    import { textToVector, fetchConceptFromText, addMaterial } from "./classAPI";
    const message = useMessage();
    
    function create_materialTable_columns( {download, modify, remove} ) {
        return [
            {
                title: "檔名",
                key: "fileName",
                sorter: 'default',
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
                                    onClick: () => download(row)
                                }, 
                                { default: () => "生成" }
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

    const materialTable_columns = create_materialTable_columns(
        {
            download(row) {
                message.info('生成 ' + row.fileName);
            },
            remove(row) {
                message.info('刪除 ' + row.fileName);
            }
        }
    );

    const materialTable_data = [
        {fileName: "w14_network_compression", key: 0},
        {fileName: "w13_autoencoders_and_GAN", key: 1},
        {fileName: "w11_segmentation", key: 2}
    ];

    const show_materialForm = ref(false); // 是否顯示新增教材表單，預設為關閉

    const materialForm_value = ref(
        {
            material_name: null,
            selectedConcept: []
        }
    );

    function create_materialFormConcepts_columns() {
        return [
            {
                type: 'selection'
            },
            {
                title: "概念",
                key: "concept",
                align: "center"
            }
            // {
            //     title: "概念",
            //     key: "concept",
            //     align: "center",
            //     render(row) {
            //         return h(NInput, {
            //             value: row.concept,
            //             onUpdateValue: (value) => {
            //                 row.concept = value;
            //             }
            //         });
            //     }
            // }
        ];
    }

    const materialFormConcepts_columns = create_materialFormConcepts_columns();
    const materialFormConcepts_data = ref();

    const upload_isDisable = ref(false);







    // 獲取檔案中所有文字
    function getTextFromFile(file) {
        return new Promise(
            (resolve, reject) => {
                
                // 設定 PDF.js 所使用的 Web Worker 的腳本路徑，這個腳本負責處理解析 PDF 檔的各種運算
                // Web Worker 是瀏覽器提供的一種技術，可以讓 JavaScript 在背景執行而不會影響主執行緒
                // 這個 Worker 會在背景中解析 PDF 檔案內容，並將結果回傳到主執行緒。
                GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs";
                const fileReader = new FileReader();
                fileReader.readAsArrayBuffer(file); // 以 ArrayBuffer 方式讀取檔案
                let textContent = '';
                // 當檔案讀取完成
                fileReader.onload = async function() {
                    const typedarray = new Uint8Array(this.result); // 將檔案轉為 Uint8Array
                    try {
                        
                        const pdf = await getDocument( { data: typedarray } ).promise; // 讀取 PDF 檔案
                        // 逐頁提取文字
                        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                            const page = await pdf.getPage(pageNum);
                            const text = await page.getTextContent();
                            // 合併文字
                            const pageText = text.items.map(item => item.str).join(' ');
                            textContent += `Page ${pageNum}:\n${pageText}\n\n`;
                        }
                        resolve(textContent); // 回傳文字內容
                    }
                    catch (error) {
                        message.error("讀取 PDF 發生錯誤：" + error.message);
                    }
                };
            }
        )
    }

    // 將檔名及所獲取之概念填入新增教材表單並顯示
    function fillAndShowMaterialForm(fileName, formattedConcepts) {
        
        materialForm_value.value.material_name = fileName;
        materialFormConcepts_data.value = formattedConcepts;
        // 預設勾選所有概念
        materialForm_value.value.selectedConcept = formattedConcepts.map(item => item.concept);
        show_materialForm.value = true;
    }

    // 去除副檔名
    function removeFileExtension(fileName) {
        let lastDotIndex = fileName.lastIndexOf('.'); // 取得最後一個'.'的index
        if(lastDotIndex == -1) { // 如果index = -1 表示檔名中沒有'.'(沒有副檔名)
            return fileName
        }
        else{
            return fileName.substring(0, lastDotIndex)
        }
    }

    // 將取出的概念改為 data table 所需的資料格式
    function reformatConcepts(concepts) {
        return concepts.map(
            (concept_name) => (
                {
                    concept: concept_name
                }
            )
        );
    }
    
    const fileUploadHandler = async (fileObj) => {

        upload_isDisable.value = true;
        
        // 顯示 loading 訊息框，並且使用await確保message組件渲染完成code才會繼續往下執行
        const messageInstance = await new Promise(
            (resolve) => resolve( message.loading("正在獲取概念，請稍候...", 0) )
        );

        // 取得上傳的檔案及檔名
        const file = fileObj.file.file;
        const fileName = removeFileExtension(file.name)

        // 先確認檔案是 PDF
        if (file.type !== "application/pdf") {
            message.error("請上傳 PDF 檔案！");
            messageInstance.destroy(); // 關閉 loading 訊息框
            return;
        }

        // 獲取檔案中所有文字
        const textContent = await getTextFromFile(file);

        // 獲取教材所有概念
        // const concepts = await fetchConceptFromText(textContent);
        
        // 測試資料
        const concepts = [
            'Training Data',
            'Validation Data',
            'Test Data'
        ]

        const formattedConcepts = reformatConcepts(concepts)
        // console.log(formattedConcepts);


        
        

        // 將文字內容轉為向量
        // await textToVector(textContent, fileName);

        // 將檔名及所獲取之概念填入新增教材表單並顯示
        fillAndShowMaterialForm(fileName, formattedConcepts);

        
        upload_isDisable.value = false;
        messageInstance.destroy(); // 關閉 loading 訊息框
        message.success('概念擷取完成！！！！！')

    };

    async function submit_materialForm() {

        console.log(materialForm_value.value);
        
        // materialForm_value.value.selectedConcept = []; // 清空所選概念

        await addMaterial(materialForm_value.value)
        
        



        // 關閉表單
        // show_materialForm.value = false;

    }







    onMounted(
        () => {
            // onmounted
        }
    );

</script>
<style>

    .table_style {
        width: 500px;
    }
    .upload_style {
        width: 500px;
        margin-bottom: 10px;
    }
    
</style>