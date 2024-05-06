<template>
  <n-card class="content" :bordered="false" >
    <n-flex vertical justify="center" style="height: 100dvh;">
      <n-result status="500" title="500 Server Error"
      description="Server error may prove that you need hiring more developers." size="huge">
        <template #footer>
          <n-flex vertical>
            <n-countdown :render="renderCountdown" :precision="3" :duration="5000" :active="true" @finish="gohome"/>
          </n-flex>
          <n-card :bordered="false" style="width: 50%; margin: auto;"> <!-- Added margin auto for horizontal centering -->
            <!-- <n-progress
              type="line"
              status="warning" 
              :percentage="progress"
              :indicator-placement="'inside'"
              processing
            /> -->
            <div
              ref="loadingBarTargetRef"
              style="
                position: absolute;
                inset: 0;
                border-radius: var(--n-border-radius);
                overflow: hidden;
                pointer-events: none;
              "
            />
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
  router.replace("/main/home")
}
const renderCountdown = ({seconds, milliseconds}) => {
  progress.value = ((5-seconds)/5)*100;
  // console.log(progress.value)
  if(seconds ===0 && milliseconds < 500){
    loadingBar.finish()
    console.log({
      seconds: seconds,
      milliseconds: milliseconds
    })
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