<template>
  <div class="Main" style="height: 95vh;">
    <n-flex style="height: 93vh;" justify="space-around" size="large">
      <n-flex vertical justify="space-around">
        <n-table class="table" striped>
          <thead>
            <tr>
              <th>#</th>
              <th>科目</th>
              <th>範圍</th>
              <th>成績</th>
              <th>日期</th>
              <th>答題記錄</th>
            </tr>
          </thead>
          <tbody>
            <!-- 检查是否有数据 -->
            <tr v-if="records.length > 0" v-for="(record, index) in records" :key="record.anwser_id">
              <td>{{ index + 1 }}</td>
              <td>{{ record.class }}</td>
              <td>{{ record.session_range }}</td>
              <td>{{ record.total_score !== null && record.total_score !== undefined ? record.total_score : '批改中' }}</td>
              <td>{{ new Date(record.anwser_date).toLocaleDateString() }}</td>
              <td> <EnterOutlineIcon style="width: 25px; cursor: pointer;" @click="todetail(record)" /></td>
            </tr>
            <!-- 如果没有数据，则显示一行提示信息 -->
            <tr v-else>
              <td colspan="6" class="no-data">尚無答題記錄</td>
            </tr>
          </tbody>
        </n-table>
      </n-flex>
    </n-flex>
  </div>  
</template>



  
  <script setup>
  import { ref, onMounted } from 'vue';
  import axios from 'axios';
  import { useRouter } from 'vue-router';
  import { EnterOutline as EnterOutlineIcon } from '@vicons/ionicons5';
  import { CatchStudentTableAPI } from'@/config/ApiRoutes';
  const router = useRouter();
  const props = defineProps(['NewPermissions']);
  let records = ref([])
  onMounted(() => {
      
      axios.get(CatchStudentTableAPI, {
        params: {
          student: props.NewPermissions.name.value, // 假设 student 是响应式引用，类似于 class_option 和 type_option
        },
        
      })
      .then(response => {
        records.value = response.data
      })
      .catch(error => {
        message.error("處理過程發生錯誤:作答紀錄獲取失敗");
      });
});
function todetail(record) {
  // 检查 total_score 是否为 null 或 undefined
  const score = record.total_score !== null && record.total_score !== undefined ? record.total_score : '批改中';
  


  router.push({
    name: 'Detail',
    params: {
      id: props.NewPermissions.name.value,
      class: record.class, // 科目
      sessionRange: record.session_range, // 範圍
      // score: score,  // 使用处理后的分数
    },
  });
}





  </script>
  
  <style scoped>
.table{
  height: 90%;
  width: 75vw;
  
}

.no-data {
  text-align: center;
  /* 垂直居中 */
  vertical-align: middle;
  /* 文本大小 */
  font-size: 20px; /* 或根据需要调整 */
}
@media (max-width: 1380px) {

}
/* 針對放大的情況 */
@media screen and (min-resolution: 2dppx) {

}
</style>
  