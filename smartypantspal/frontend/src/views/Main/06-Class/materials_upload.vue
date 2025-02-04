<template>

    <n-upload
        @change="fileUploadHandler"
        :show-file-list="false"
        ref="uploadRef"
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


    const uploadRef = ref();

    const fileUploadHandler = ( fileObj ) => {

        const file = fileObj.file;

        if (file.type !== "application/pdf") {
            message.error("請上傳 PDF 文件！");
            return;
        }

        console.log(file);

        // const fileArrayBuffer = file.arrayBuffer();


        // const pdfDoc = await pdfjsLib.getDocument(arrayBuffer).promise; // 使用 PDF.js 讀取 PDF 檔
        
        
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