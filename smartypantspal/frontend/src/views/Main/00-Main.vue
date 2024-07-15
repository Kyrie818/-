<template>
  <n-layout class="body">
    <n-layout-header bordered>
      <!-- Navigation bar section -->
      <n-flex class="nav_bar" justify="space-around" size="large">
        <!-- Application title -->
        <div class="title">SmartyPantsPal</div>
        <!-- Custom navigation bar component -->
        <n-flex vertical justify="center">
          <navigationbar :NewPermissions="props.NewPermissions"/>
        </n-flex>
        <!-- User component to handle user related functionalities -->
        <User :NewPermissions="props.NewPermissions"/>
      </n-flex>
    </n-layout-header>
    <n-layout-content>
      <!-- Main content area where router views are displayed -->
      <div>
          <router-view v-slot="{ Component }" :NewPermissions="props.NewPermissions" v-model="theme">
            <!-- <transition
              :name="transitionName"
              mode="out-in"
              :duration="500"
            > -->
            <transition
              name="fade"
              mode="out-in"
              :duration="300"
            >
              <component :is="Component" />
            </transition>
          </router-view>
      </div>
    </n-layout-content>
  </n-layout>
</template>

<script setup>
import { inject, onMounted, onUnmounted,provide,ref } from 'vue';
import navigationbar from '@/components/Main/Navigationbar.vue';
import User from '@/components/Main/User.vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import { useTerminal } from '@/utils/terminal';
import { 
  useMessage ,
  useDialog , 
  useDialogReactiveList,
  NLayout, 
  NLayoutHeader,
  NLayoutContent,
  NLayoutFooter,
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
const ModStatus = inject('ModStatus');

// const pageOrder = [
//   { regex: /^\/main\/home/, index: 1 },
//   { regex: /^\/main\/test\/*/, index: 2 },
//   { regex: /^\/main\/practice\/*/, index: 3 }
// ]
// const transitionName = ref('slide-right')

// const currentPageIndex = computed(() => {
//   const routePath = router.currentRoute.value.path;  
//   const matchingRule = pageOrder.find(rule => rule.regex.test(routePath));
//   return matchingRule ? matchingRule.index : 0;
// });
// let previousPageIndex = 0; 
// watch(currentPageIndex, (newIndex) => {
//   transitionName.value = newIndex > previousPageIndex ? 'slide-left' : 'slide-right';
//   console.log({
//     currentPageIndex: currentPageIndex.value,
//     "transitionName.value":transitionName.value,
//     "previousPageIndex":previousPageIndex,
//     "newIndex":newIndex
//   })
//   previousPageIndex = newIndex;  
// });
const placementArray = [
  // Array of available placements for messages
  { placement: "top"},
  { placement: "bottom"},
  { placement: "top-left"},
  { placement: "top-right"},
  { placement: "bottom-left"},
  { placement: "bottom-right"}
];
const placementMap = {
  '-t': 'top',
  '-b': 'bottom',
  '-tl': 'top-left',
  '-tr': 'top-right',
  '-bl': 'bottom-left',
  '-br': 'bottom-right'
};
// Function to change message placement
const changeMsgPlacement = (newPlacement) => {
  if (!newPlacement) {
    message.info(`Current message placement is ${placement.value}`);
    return;
  }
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

const ModArray = [
  // Array of available placements for messages
  { Mod: "test"},
  { Mod: "normal"},
];
const ModMap = {
  '-t': 'test',
  '-n': 'normal',
};
const changeMod = (newMod) => {
  // console.log(props)
  if(props.NewPermissions.isboss.value){
    if (!newMod) {
      message.info(`Current mod is ${ModStatus.value}`);
      return;
    }
    const isValidMod = ModArray.some(p => p.Mod === newMod);
    if (isValidMod) {
      try{
        ModStatus.value = newMod;
        message.info(`Access mod changed to ${newMod}`);
        // message.info("This change won't save.")
      }
      catch(error){
        message.error('An error occured when changing mod.');
        console.log(error)
      }
    }else{
      message.error('Invalid mod specified');
      const availableMod = ModArray.map(p => p.Mod).join(', ');
      message.info(`Avaliable mod: ${availableMod}`, {duration: 5e3, showIcon: false})
    } 
  }else{
    message.error('Access Denied');
  }
  // console.log({
  //   mod: ModStatus.value
  // })
};
// Function to toggle the theme
const changetheme = () =>{
  theme.value = !theme.value
  message.info("ThemeChanged")
  message.info("This change won't save.")
}

// Command pattern for handling special keyboard inputs
const customCommands  = {
  '/logout': () => logout(),
  '/changetheme': () => changetheme(),
  '/theme': () => changetheme(),
  '/msg': (val) => {
    const fullPlacement = placementMap[val] || val;
    changeMsgPlacement(fullPlacement);
  },
  '/mod': (val) => {
    const fullMod = ModMap[val] || val;
    changeMod(fullMod);
  },
  
};
const { handleKeydown, commands } = useTerminal(customCommands);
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

const totalScore = ref("");

provide('totalScore', totalScore);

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
.slide-right-enter-from,
.slide-left-leave-to {
  opacity: 0;
  transform: translateX(-100%);
}
.slide-left-enter-from,
.slide-right-leave-to {
  opacity: 0;
  transform: translateX(100%);
}

.slide-right-leave-from,
.slide-right-enter-to,
.slide-left-leave-from,
.slide-left-enter-to {
  opacity: 1;
}

.slide-right-leave-active,
.slide-right-enter-active,
.slide-left-leave-active,
.slide-left-enter-active {
  transition: all 0.5s;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
