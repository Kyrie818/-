<template>
    <n-data-table
        :columns="recordTable_columns"
        :data="recordTable_data"
        :pagination="{ pageSize: 10 }"
        :bordered="false"
        :style="{ fontSize: fontSize + 'px' }"
        class="table_style"
    />

    <n-button @click="testfunction">asd</n-button>




</template>

<script setup>

    function create_recordTable_columns() {
        return [
            { title: "時間", key: "time" },
            { title: "使用者", key: "userName"},
            { title: "學號", key: "userID"}
        ]
    }

    const recordTable_columns = create_recordTable_columns();

    



    
    
    function formatDateTime(date) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = `0${d.getMonth() + 1}`.slice(-2);
        const day = `0${d.getDate()}`.slice(-2);
        const hour = `0${d.getHours()}`.slice(-2);
        const minute = `0${d.getMinutes()}`.slice(-2);
        const second = `0${d.getSeconds()}`.slice(-2);
        return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
    }

    let startTime = ref();


    function testfunction() {
        startTime.value = new Date();
        startTime.value = formatDateTime(startTime.value);
        console.log(startTime.value);
    }


    const recordTable_data = ref(
        [
            {time: "下午 06:42:10", userName: "吳柏處", userID: "C109151115"},
            {time: "下午 06:42:11", userName: "吳柏起", userID: "C109151118"},
            {time: startTime, userName: "羅波高", userID: "C109151119"}
        ]
    );







    const fontSize = inject('fontSize');
    watch(fontSize, (newSize) => {
        document.documentElement.style.setProperty('--global-font-size', `${newSize}px`);
    });
    // Set up event listeners and DOM manipulations on component mount
    onMounted(() => {
        document.documentElement.style.setProperty('--global-font-size', `${fontSize.value}px`);
    });

</script>

<style scoped>
    .table_style {
        align-items: center;
        width: 1000px;
        max-width: 90%;
    }
    :root {
        --global-font-size: 16px;
    }
    .n-data-table{
        font-size: var(--global-font-size);
    }
</style>