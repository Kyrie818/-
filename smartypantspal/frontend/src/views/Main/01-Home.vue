<template>
  <n-layout>
    <n-layout-content>
      <div class="page">
        <div class="Main">
          <n-grid cols="1 400:4 600:4" :x-gap="12" :y-gap="12">
            <n-gi span="1 400:1 600:1 800:1">
              <n-grid cols="1 400:1 600:1" :x-gap="12" :y-gap="12">
                <n-gi span="1 400:1 600:1 800:1">
                  <n-card tag='div' class="section announce">
                    <h2>公告</h2>
                    <p>重要的課程更新和通知。</p>
                    <n-badge :value="2" dot  :offset="[2,10]">
                      <n-button type="info" @click="goToRoute('announce')">查看公告</n-button>
                    </n-badge>
                  </n-card>
                </n-gi>
                <n-gi span="1 400:1 600:1 800:1">
                  <n-card tag='div' class="section announce">
                      <h2>成績預警</h2>
                      <p>尚未公布</p>
                      <n-button type="info" @click="goToRoute('announce')">查看詳情</n-button>
                  </n-card>
                </n-gi>
              </n-grid>  
            </n-gi>
            <n-gi span="1 400:3 600:3 800:3">
              <n-flex justify="space-around" size="large">
                <n-grid cols="1 400:2 600:2" :x-gap="12" :y-gap="12">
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
          </n-grid>  
        </div>
      </div>
    </n-layout-content>
    
  </n-layout>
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
body {
  margin: 0;
  padding: 0;
  background: #1A2B34;
  color: white;
}
.Main {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 75%;
  margin:50px;
}
.page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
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

 
</style>
