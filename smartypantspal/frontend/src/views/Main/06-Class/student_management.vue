<template>
    <div class="actionContainer_style">
        <n-select :options="course_options" class="selectStyle"/>
        <n-button type="primary" animated @click="addStudent">
            新增學生
        </n-button>
    </div>
    <n-data-table
        :columns="studentTable_columns"
        :data="studentTable_data"
        :pagination="{ pageSize: 10 }"
        :bordered="false"
        class="table_style"
        @update:checked-row-keys="student_checkHandler"
    />
</template>

<script setup>

    import { NButton, useMessage } from "naive-ui";

    const message = useMessage();

    function create_studentTable_columns( {modify, remove} ) {
        return [

            { type: 'selection'},
            { title: "學號", key: "studentID"},
            { title: "姓名", key: "studentName" },
            { title: "信箱", key: "studentEmail" },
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

    const studentTable_columns = create_studentTable_columns({
        modify(row) {
            message.info('修改 ' + row.studentName);
        },
        remove(row) {
            message.info('刪除 ' + row.studentName);
        }

    });

    const studentTable_data = [
        { studentID: 7112056019, studentName: "吳柏處", studentEmail: "C109151115@nkust.edu.tw", key:0 },
        { studentID: 7112056019, studentName: "吳柏起", studentEmail: "C109151118@nkust.edu.tw", key:1 },
        { studentID: 7112056019, studentName: "羅波高", studentEmail: "C109151119@nkust.edu.tw", key:2 }
    ];

    const addStudent = () => {
        message.info('新增學生!!!!!!');
    };

    const student_checkHandler = (rowKeys) => {
        if(rowKeys[0] != null) {
            message.info(rowKeys[0]);
        }
    };

    const course_options = [
        {
            label: "電腦視覺",
            value: "computerVision",
            disabled: false
        },
        {
            label: "自然語言處理",
            value: "NLP",
            disabled: false
        }
    ];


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
        width: 200px;   
        max-width: 90%;
    }
    .table_style {
        align-items: center;
        width: 1000px;
        max-width: 90%;
    }
</style>