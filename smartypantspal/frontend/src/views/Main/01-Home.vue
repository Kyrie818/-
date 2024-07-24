<template>
  <n-scrollbar style="max-height: 95vh;flex: 1; overflow-y: auto;" >
    <div class="page">
      <div class="Main">
        <n-grid cols="1 1380:5 1835:5" :x-gap="12" :y-gap="12">
          <n-gi span="1">
            <n-grid cols="1" :x-gap="12" :y-gap="12">
              <n-gi span="1">
                <n-card tag='div' class="section announce">
                  <h2>公告</h2> 
                    <n-infinite-scroll style="height: 240px" :distance="10" @load="handleLoad">
                      <div v-for="i in count" :key="i" class="item">
                        公告訊息{{ i }}
                      </div>
                    </n-infinite-scroll>
                  <n-badge :value="2" dot  :offset="[2,10]">
                    <n-button type="info" @click="goToRoute('announce')">查看所有公告</n-button>
                  </n-badge>
                </n-card>
              </n-gi>
              <n-gi span="1">
                <n-card tag='div' class="section announce">
                    <h2>成績預警</h2>
                    <n-infinite-scroll style="height: 240px" :distance="10" @load="handleLoad">
                      <div v-for="i in count" :key="i" class="item">
                        您在課目{{ i }}已被列為預警對象
                      </div>
                    </n-infinite-scroll>
                    <n-button type="info" @click="goToRoute('announce')">查看詳情</n-button>
                </n-card>
              </n-gi>
            </n-grid>  
          </n-gi>
          <n-gi span="1 800:3">
            <n-flex justify="space-around" size="large">
              <n-grid cols="1 800:2" :x-gap="12" :y-gap="12">
                <n-gi>
                  <n-card tag='div' class="section activity">
                    <h2>最近活動</h2>
                    <p>查看最近的學習記錄和成果</p>
                    <n-button type="info" @click="goToRoute('history')">查看詳情</n-button>
                  </n-card>
                </n-gi>
                <n-gi>
                  <n-card tag='div' class="section exams">
                    <h2>即將到來的考試</h2>
                    <p>下一次考試：電腦視覺</p>
                    <n-button type="warning" @click="goToRoute('history')">準備考試</n-button>
                  </n-card>
                </n-gi>
              </n-grid>
              <n-card tag='div' class="section progress">
                <h2>課程進度</h2>
                <n-progress :percentage="75"></n-progress>
                <p>完成了 75% 的課程內容。</p>
              </n-card>
            </n-flex>
          </n-gi>
          <n-gi span="1 400:1 600:1 800:1">
            <n-card tag='div' class="section progress">
              <h2>測驗系統行事曆</h2>
              <n-flex>
                <n-timeline >
                  <n-timeline-item
                    type="error"
                    title="已逾期"
                    content="電腦視覺-1"
                    time="2024-07-25 23:59"
                  />
                  <n-timeline-item 
                    type="warning" 
                    title="即將截止"
                    content="電腦視覺-2" 
                    time="2024-07-27 23:59" 
                  />
                  <n-timeline-item
                    type="success"
                    title="已發佈"
                    content="電腦視覺-HW3" 
                    time="2024-08-01 23:59" 
                  />
                  <n-timeline-item
                    type="success"
                    title="已發佈"
                    content="電腦視覺-HW4" 
                    time="2024-08-02  23:59" 
                    />
                  <n-timeline-item
                    type="success"
                    title="已發佈"
                    content="電腦視覺-HW5" 
                    time="2024-08-03 23:59" 
                  />
                </n-timeline>
              </n-flex>
            </n-card>
          </n-gi>
        </n-grid>  
      </div>
    </div>
  </n-scrollbar>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useMessage } from 'naive-ui';
const container = ref(null);
const router = useRouter();
const message = useMessage()
function goToRoute(name) {
  if(name == 'announce' ){
    message.warning('頁面建置中')
  }else{
    router.push({ name });
  }
}
const count = ref(6);
const handleLoad = () => {
  count.value += 1;
};
onMounted(() => {
  const containerElement = container.value;
  if (containerElement) {
    const cloneContainer = containerElement.cloneNode(true);
    cloneContainer.classList.add('duplicate');
    containerElement.append(cloneContainer);

    containerElement.addEventListener('click', () => {
      containerElement.classList.add('slide', 'no-load');
      const rows = containerElement.querySelectorAll('.row');
      const lastRow = rows[rows.length - 1];
      lastRow.addEventListener('animationend', () => {
        containerElement.classList.remove('slide');
      });
    });
  }
});
</script>

<style scoped>
.Main {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 75%;
  margin:30px;
  padding:20px;
}
.page {
  display: flex;
  flex-direction: column;
  align-items: center; 
  width: 100%;
  height: 95vh;
}
.section {
  padding: 20px;
  border-radius: 10px;
}

h2 {
  margin-top: 0;
}

.section .n-button {
  margin-top: 10px;
}
.item {
  display: flex;
  align-items: center;
  height: 46px;
  justify-content: center;
  margin-bottom: 10px;
  background-color: rgba(2, 172, 223, 0.045);
}

.item:last-child {
  margin-bottom: 0;
}
@media (max-width: 1380px) {
  .page{
    height: 93vh;
    display: flex; 
    flex-direction: column;
  }
}
</style>
