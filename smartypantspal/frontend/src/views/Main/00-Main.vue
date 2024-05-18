<template>
  <n-layout class="body">
    <n-layout-header bordered>
      <!-- Navigation bar section -->
      <n-flex class="nav_bar" justify="space-around" size="large">
        <!-- Application title -->
        <div class="title">ITS</div>
        <!-- Custom navigation bar component -->
        <n-flex vertical justify="center">
          <navigationbar :NewPermissions="props.NewPermissions"/>
        </n-flex>
        <!-- User component to handle user related functionalities -->
        <User :NewPermissions="props.NewPermissions"/>
      </n-flex>
    </n-layout-header>
    <n-layout>
      <!-- Main content area where router views are displayed -->
      <div>
          <router-view :NewPermissions="props.NewPermissions" v-model="theme"/>
      </div>
    </n-layout>
  </n-layout>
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
import { logoutAPI }  from'@/config/ApiRoutes';
// Hook initialization for dialog, message, and router functionalities
const dialog = useDialog();
const message = useMessage();
const router = useRouter();
// Dynamic theming support
const theme = defineModel()
const props = defineProps(['NewPermissions']);
// Inject placement setting from parent or other providers
const placement = inject('placement');
const placementArray = [
  // Array of available placements for messages
  { placement: "top"},
  { placement: "bottom"},
  { placement: "top-left"},
  { placement: "top-right"},
  { placement: "bottom-left"},
  { placement: "bottom-right"}
];

// Function to change message placement
const changeMsgPlacement = (newPlacement) => {
  const isValidPlacement = placementArray.some(p => p.placement === newPlacement);
  if (isValidPlacement) {
    placement.value = newPlacement;
    message.info(`Message placement changed to ${newPlacement}`);
    message.info("This change won't save.")
  } else {
    message.error('Invalid placement specified');
    const availablePlacements = placementArray.map(p => p.placement).join(', ');
    message.info(`Avaliable placment: ${availablePlacements}`, {duration: 10e3, showIcon: false})
  }
};

// Function to toggle the theme
const changetheme = () =>{
  theme.value = !theme.value
  message.info("ThemeChanged")
  message.info("This change won't save.")
}

// Command pattern for handling special keyboard inputs
const commands = {
  '/logout': () => logout(),
  '/changetheme': () => changetheme(),
  '/theme': () => changetheme(),
  '/exit': () => {
    dialog.destroyAll(); 
  },
  '/list': () => {
    const commandList = Object.keys(commands).join(', ');
    message.info(`Available commands: ${commandList}`, {duration: 10e3, showIcon: false});
  },
  '/msg': (val) => {
    changeMsgPlacement(val);
  }
};

const dialogReactiveList = useDialogReactiveList() 
const handleKeydown = (event) => {
  if (event.key === '/' && dialogReactiveList.value.length === 0 && router.currentRoute.value.name !== "question") {
    dialog.warning({
      title: '>_',
      content: () => {
        return h('input', {
          type: 'text',
          placeholder: 'use /exit to close terminal.',
          onKeydown: (e) => {
            if (e.key === 'Enter') {
              const input = e.target.value.trim();
              const parts = input.split(' '); 
              const command = parts[0];
              const params = parts.slice(1).join(' ');
              if (commands[command]) {
                commands[command](params);
                dialog.destroyAll();
              } else {
                message.warning('Invalid command. Use /list to see all commands.');
              }
            }
          },
          style: { width: '100%' }
        });
      },
      autoFocus:true, 
      closable :false,
      maskClosable: false,
      closeOnEsc:false, 
      showIcon:false 
    });
  }  
  // else if(router.currentRoute.value.name == "question"){
  //   message.warning("Terminal  is not allow to use in this page.")
  // }
};

// Function to handle user logout
const logout = async () => {
  try {
    const response = await axios.post(logoutAPI, {}, { withCredentials: true });
    router.push({ name: "Login" })
  } catch (error) {
    message.error('Something went wrong during logout');
  }
};

// Event listeners for component lifecycle
onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});
onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<style> 
.title{
  align-self: center;
  font-weight: bold;
  font-size: 20px;
}
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.router{
  flex-direction: column;
  flex-grow: 1;
  display: flex;
}
.n-layout .n-layout-scroll-container {
  overflow-x: unset;  
}

.nav_bar{
  height: 5vh;
}

/* 當視窗寬度小於800px時，調整布局 */
@media (max-width: 1380px) {
  .body {
    font-size: 12px; /* 縮小字體大小以適應較小屏幕 */
  }
  .nav_bar{
    height: 7vh;
  }
  .title{
    font-size: 25px;
  }
}
/* 針對放大的情況 */
@media screen and (min-resolution: 2dppx) {
  .body {
    font-size: 18px; /* 放大字體對高分辨率螢幕 */
  }
}
</style>
