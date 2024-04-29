<template>
    <n-card tag="div">
      <n-flex align="center" justify="center" style="width: 100dvw;height: 100dvh;">
        <n-card     
        :bordered="false">
          <n-result
          status="403"
          title="403 Forbidden"
          description="Our Navigation Guard has reject the request."
          size="huge"
          >
          <template #footer>
            <n-button @click="gohome">回首頁</n-button>
          </template>
          </n-result>
  
          <!-- 用loading-bar和Countdown處裡自動跳轉 -->
   
        </n-card>
      </n-flex>
    </n-card>
  </template>
  
  <script setup>
import { ref } from 'vue';
import { useMessage } from 'naive-ui';
import { useRouter } from 'vue-router';
const router = useRouter();
const message = useMessage();
const progress = ref(0);
const gohome = ()=>{
  router.replace("/main/home")
}
onMounted(() => {
  message.error("導航守衛已禁止此操作")
  message.error("權限不足, 請使用正規方式進入頁面")
});
  </script>