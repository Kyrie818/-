<template>

    <n-upload
        @change="fileUploadHandler"
        :show-file-list="false"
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
    
</template>

<script setup>

    import { h, ref } from "vue";
    import { NButton, useMessage } from "naive-ui";
    import { getDocument } from "pdfjs-dist";
    import { GlobalWorkerOptions } from "pdfjs-dist";
    import { textToVector } from "./classAPI";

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

    const materialTable_columns = create_materialTable_columns({
        download(row) {
            message.info('生成 ' + row.fileName);
        },
        remove(row) {
            message.info('刪除 ' + row.fileName);
        }
    });

    const materialTable_data = [
        {fileName: "w14_network_compression", key: 0},
        {fileName: "w13_autoencoders_and_GAN", key: 1},
        {fileName: "w11_segmentation", key: 2}
    ];

    const addFile = () => {
        message.info('檔案上傳!!!!!!');
    }







    const fileUploadHandler = async (fileObj) => {
        
        GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs";
        

        const file = fileObj.file.file; // 取得上傳的檔案

        // 先確認檔案是 PDF
        if (file.type !== "application/pdf") {
            message.error("請上傳 PDF 檔案！");
            return;
        }

        const fileReader = new FileReader();
        fileReader.readAsArrayBuffer(file); // 以 ArrayBuffer 方式讀取檔案

        // 當檔案讀取完成
        fileReader.onload = async function() {

            const typedarray = new Uint8Array(this.result); // 將檔案轉為 Uint8Array

            try {
                
                const pdf = await getDocument( { data: typedarray } ).promise; // 讀取 PDF 檔案
                
                let textContent = '';

                // 逐頁提取文字
                for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                    const page = await pdf.getPage(pageNum);
                    const text = await page.getTextContent();

                    // 合併文字
                    const pageText = text.items.map(item => item.str).join(' ');
                    textContent += `Page ${pageNum}:\n${pageText}\n\n`;
                }

                console.log(textContent); // 輸出所有頁面的文字內容
                await textToVector(textContent); // 將文字內容轉為向量

            }
            catch (error) {
                message.error("讀取 PDF 發生錯誤：" + error.message);
            }

        };

        




    };
















    onMounted(() => {
        // onmounted
    });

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