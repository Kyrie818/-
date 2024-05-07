<template>
  <n-card class="content" :bordered="false" >
    <n-flex vertical justify="center" style="height: 100dvh;">
      <n-result status="404" title="404 查無此頁"
      description="頁面不存在，你個小王八蛋別想亂來(#`皿´)" size="huge">
        <template #footer>
          <n-flex vertical>
            <n-countdown :render="renderCountdown" :precision="3" :duration="5000" :active="true" @finish="gohome"/>
          </n-flex>
          <n-card :bordered="false" style="width: 50%; margin: auto;"> <!-- Added margin auto for horizontal centering -->
            <n-progress
              type="line"
              status="warning" 
              :percentage="progress"
              :show-indicator="false" 
              processing
            />
            <!-- <div
              ref="loadingBarTargetRef"
              style="
                position: absolute;
                inset: 0;
                border-radius: var(--n-border-radius);
                overflow: hidden;
                pointer-events: none;
              "
            /> -->
          </n-card>       
          <n-button strong secondary type="error" @click="gohome">回首頁</n-button>
        </template>
      </n-result>
      
    </n-flex>
  </n-card>
</template>

<script setup>
import { ref, onMounted, inject } from 'vue';
import { useMessage, useLoadingBar } from 'naive-ui';
import { useRouter } from 'vue-router';
const router = useRouter();
const message = useMessage();
const loadingBar = useLoadingBar()
const loadingBarTargetRef = inject('loadingBarTargetRef')
const progress = ref(0);
const gohome = ()=>{
  // message.info("gohome")
  loadingBar.finish()
  router.replace("/main/home")
}
const renderCountdown = ({seconds, milliseconds}) => {
  
  // console.log({
  //     seconds: seconds,
  //     milliseconds: milliseconds
  //   })
  // console.log(progress.value)
  if(seconds ===0 && milliseconds < 300){
    progress.value = 100;
    loadingBar.finish()
  }else{
    progress.value = ((5-(seconds+milliseconds/1000))/5)*100;
  }
  return `${String(seconds).padStart(1, '0')}秒後自動跳轉...`;
};
onMounted(() => {
  message.error("頁面不存在")
  loadingBar.start()  
});
</script>
<style scoped>
.content{
  padding: 0;
}
</style>