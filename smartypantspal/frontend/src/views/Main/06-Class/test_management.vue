<template>
    
    <n-data-table
        :columns="examTable_columns"
        :data="examTable_data"
        
        class="table_style"
    />








</template>

<script setup>

    import { getExamByClassId } from "./classAPI";
    import { NButton, useMessage } from "naive-ui";

    const message = useMessage();

    function create_examTable_columns( {modifyQuestion, remove} ) {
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

    const examTable_columns = create_examTable_columns(
        {
            modifyQuestion(row) {
                message.info('修改題目  ' + row.week);
            },
            remove(row) {
                message.info('刪除 ' + row.week);
            }
        }
    );

    const examTable_data = ref();
























    // const result = await getExamByClassId(1);
    // console.log(result)



    onMounted(
        async() => {

            // const result = await getExamByClassId(1);
            // console.log(result)

            
            examTable_data.value = await getExamByClassId(1);
            
            console.log(new Date().toLocaleString("zh-TW", { timeZone: "Asia/Taipei" }));






        }
    )














</script>

<style scoped>

    .table_style {
        width: 90%;
    }




</style>