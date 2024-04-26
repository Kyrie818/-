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
import { ref, onMounted, onUnmounted, defineComponent } from 'vue';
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
// Reactive variable for student number
const theme = defineModel()
const props = defineProps(['NewPermissions']);
// const showTerminal = ref(true); 
// console.log('props.NewPermissions.isboss:', props.NewPermissions.isboss.value)
// console.log('props.NewPermissions.name:', props.NewPermissions.name.value)

// Event emitter for emitting 'logout' and 'themeChange' events
const emit = defineEmits(['themeChange']);
const dialog = useDialog();
const message = useMessage();
const router = useRouter();
// Event handler for theme change
// const handleChange = (value) => {
//   emit('themeChange', value);
// };

const changetheme = () =>{
  theme.value = !theme.value
  message.info("ThemeChanged")
}

const commands = {
  '/logout': () => logout(),
  '/changetheme': () => changetheme(),
  '/theme': () => changetheme(),
  '/exit': () => {
    // terminalstat.value = false; // 變更狀態以關閉終端機
    dialog.destroyAll(); // 關閉對話框
  },
  '/list': () => {
    // 列出所有命令
    const commandList = Object.keys(commands).join(', ');
    message.info(`Available commands: ${commandList}`, {duration: 10e3, showIcon: false});
  }
};
// const terminalstat = ref(false)
const dialogReactiveList = useDialogReactiveList()
const handleKeydown = (event) => {
  // console.log("terminalstat.value", terminalstat.value)
  // if (event.key === '/' && terminalstat.value === false) {
  if (event.key === '/' && dialogReactiveList.value.length === 0) {
    // terminalstat.value = !terminalstat.value
    dialog.warning({
      // title: 'Use "/exit" to close terminal.',
      title: '>_',
      content: () => {
        return h('input', {
          type: 'text',
          placeholder: 'use "/exit" to close terminal.',
          onKeydown: (e) => {
            if (e.key === 'Enter') {
              const command = e.target.value;
              if (commands[command]) {
                commands[command]();
                // terminalstat.value = !terminalstat.value
                dialog.destroyAll(); // 關閉對話框    
                // console.log("terminalstat.value", terminalstat.value)
              }else {
              message.warning('Invalid command. Type /list to see all commands.');
              // terminalstat.value = !terminalstat.value
              // dialog.destroyAll();  // 仍然關閉對話框
            }
            }
          },
          style: { width: '100%' }
        });
      },
      autoFocus:true,
      closable :false,
      maskClosable: false,
      closeOnEsc:false
    });
  }
};
// const handleKeydown = (event) => {
//   if (event.key === '/' ) {  
//     const commandInput = prompt('Enter command:');
//     if (commandInput && commands[commandInput]) {
//       commands[commandInput]();
//     }
//   }
// };
const logout = async () => {
  console.log('Starting logout process...');

  try {
    // Wait for Axios POST request to complete
    const response = await axios.post('http://127.0.0.1/logout', {}, { withCredentials: true });
    console.log("Logout successful:", response.data);
    // emit('logout', logstatus); //no use enow
    console.log('Logout process completed');
    router.push({ name: "Login" }) //direct to Login page
  } catch (error) {
    // Handle error if request fails
    console.error("Logout failed:", error);
    // message.error('Something went wrong during logout');
  }
};
// Set initial theme on component mount
onMounted(() => {
  // emit('themeChange', false);
  window.addEventListener('keydown', handleKeydown);
  watchEffect(() => {
    // console.log(theme.value) 
  });
});
onUnmounted(() => {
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
