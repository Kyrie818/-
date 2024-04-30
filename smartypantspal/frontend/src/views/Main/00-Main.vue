<template>
  <!-- Naive UI Layout Component -->
  <!-- <n-message-provider> -->
    <!-- <n-dialog-provider> -->
      <n-layout class="body">
        <!-- Naive UI Layout Header Component with navigation bar and theme switch -->
        <n-layout-header bordered>
          <!-- Naive UI Flex Component for flexible layout in the header -->
          <n-flex class="nav_bar" justify="space-around" size="large">
            <!-- Title -->
            <div class="title">ITS</div>
            <!-- Navigation Bar Component with prop -->
            <navigationbar :NewPermissions="props.NewPermissions"/>
            <!-- Theme Switch Component with event listener for theme change -->
            <!-- <div> <ThemeSwitch @themeChange="handleChange" /> </div>  -->
            <User :NewPermissions="props.NewPermissions"/><!--方案三: 做成額外的下拉式選單取代主題切換按鈕  -->
          </n-flex>
        </n-layout-header>
        <!-- Nested Naive UI Layout Component -->
        <n-layout>
          <!-- Naive UI Message and Dialog Providers for global message and dialog handling -->
              <!-- Container for router-view inside a scrollbar -->
              <div class="router">
                  <!-- Router View for displaying components based on routes -->
                  <router-view :NewPermissions="props.NewPermissions" v-model="theme"/>
              </div>
          
        </n-layout>
      </n-layout>
    <!-- </n-dialog-provider>   -->
  <!-- </n-message-provider> -->
</template>

<script setup>
import { inject, ref, onMounted, onUnmounted, defineComponent } from 'vue';
import navigationbar from '@/components/Main/Navigationbar.vue';
import User from '@/components/Main/User.vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import { 
  useMessage ,
  useDialog , 
  useDialogReactiveList,
  NLayout, 
  NLayoutHeader,
  NFlex,
} from 'naive-ui';
const dialog = useDialog();
const message = useMessage();
const router = useRouter();
const theme = defineModel()
const props = defineProps(['NewPermissions']);
// console.log('props.NewPermissions.isboss:', props.NewPermissions.isboss.value)
// console.log('props.NewPermissions.name:', props.NewPermissions.name.value)
const placement = inject('placement');
const placementArray = [
  { placement: "top"},
  { placement: "bottom"},
  { placement: "top-left"},
  { placement: "top-right"},
  { placement: "bottom-left"},
  { placement: "bottom-right"}
];
const changeMsgPlacement = (newPlacement) => {
  // placement 值的有效性
  const isValidPlacement = placementArray.some(p => p.placement === newPlacement);
  if (isValidPlacement) {
    placement.value = newPlacement; // 更新 placement 的值
    // message.info(`Msgplacement: ${placement.value}`);
    message.info(`Message placement changed to ${newPlacement}`);
  } else {
    message.error('Invalid placement specified');
    const availablePlacements = placementArray.map(p => p.placement).join(', '); // 将所有位置转换为一个字符串
    message.info(`Avaliable placment: ${availablePlacements}`, {duration: 10e3, showIcon: false})
  }
};
//切換主題提示
const changetheme = () =>{
  theme.value = !theme.value
  message.info("ThemeChanged")
}
//建立指令與函數映射
const commands = {
  '/logout': () => logout(),//登出
  '/changetheme': () => changetheme(),//切換主題
  '/theme': () => changetheme(),
  '/exit': () => {
    // terminalstat.value = false; // 變更狀態以關閉終端機
    dialog.destroyAll(); // 關閉對話框
  },//關閉終端
  '/list': () => {
    // 列出所有命令
    const commandList = Object.keys(commands).join(', ');
    message.info(`Available commands: ${commandList}`, {duration: 10e3, showIcon: false});
  },
  '/msg': (val) => {
    changeMsgPlacement(val);
  }//修改提示訊息位置
};
// const terminalstat = ref(false)
const dialogReactiveList = useDialogReactiveList()//獲取當前dialog實例
const handleKeydown = (event) => {//終端觸發
  // console.log("terminalstat.value", terminalstat.value)
  if (event.key === '/' && dialogReactiveList.value.length === 0 && router.currentRoute.value.name !== "question") { //按下斜線、沒有任何對話框存在且不在作答頁面時，才可以啟動終端
    dialog.warning({
      // title: 'Use "/exit" to close terminal.',
      title: '>_',
      content: () => {
        return h('input', {
          type: 'text',
          placeholder: 'use /exit to close terminal.',
          onKeydown: (e) => {
            if (e.key === 'Enter') {
              const input = e.target.value.trim();
              const parts = input.split(' '); // Split input to get command and possible parameters
              const command = parts[0];
              const params = parts.slice(1).join(' '); // Join the rest as parameters
              if (commands[command]) {
                commands[command](params);
                dialog.destroyAll(); // 關閉對話框    
              }else {
              message.warning('Invalid command. Use /list to see all commands.');
              // dialog.destroyAll(); 
            }
            }
          },
          style: { width: '100%' }
        });
      },
      autoFocus:true, //自動聚焦，會導致自動輸入啟動終端的快捷鍵被自動輸入終端
      closable :false, //不使用內建的關閉按鈕
      maskClosable: false, //不可透過在遮罩區域點擊關閉
      closeOnEsc:false, //不可透過Esc關閉
      showIcon:false //不顯示dialog類別icon
    });
  }
};
//登出
const logout = async () => {
  // console.log('Starting logout process...');

  try {
    // Wait for Axios POST request to complete
    const response = await axios.post('http://127.0.0.1/logout', {}, { withCredentials: true });
    // console.log("Logout successful:", response.data);
    // emit('logout', logstatus); //no use enow
    // console.log('Logout process completed');
    router.push({ name: "Login" }) //direct to Login page
  } catch (error) {
    // Handle error if request fails
    // console.error("Logout failed:", error);
    // message.error('Something went wrong during logout');
  }
};
// Set initial theme on component mount
onMounted(() => {
  // emit('themeChange', false);
  //設定觸發終端的監聽，終端僅在main路徑底下有效
  window.addEventListener('keydown', handleKeydown);
  watchEffect(() => {
    // console.log(theme.value) 
  });
});
onUnmounted(() => {
  //組件生命週期結束，停止監聽
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<style> 
.title{
  align-self: center;
}
.container {
  display: flex;
  flex-direction: column;
  height: 100vh; /* 設置為視窗的高度 */
}
.router{
  flex-direction: column;
  flex-grow: 1;
  display: flex;
}
.n-layout .n-layout-scroll-container {
  overflow-x: unset;  
}
</style>
