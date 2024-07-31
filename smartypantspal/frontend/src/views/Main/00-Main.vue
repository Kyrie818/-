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
        <loading v-if="theme" v-model:active="isLoading"
        :can-cancel="false"
        :is-full-page="false"
        background-color="rgba(255, 255, 255, 1)"
        :opacity="1"
        transition="none"
        >
        <div class="loadingio-spinner-spinner-2by998twmg8"><div class="ldio-yzaezf3dcmj">
        <div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div>
        </div></div>
        <div class="loading-text">Loading</div>
        </loading>
        <loading v-else-if="!theme" v-model:active="isLoading"
        :can-cancel="false"
        :is-full-page="false"
        background-color="rgba(26, 43, 52, 1)"
        :opacity="1"
        transition="none"
        >
        <div class="loadingio-spinner-spinner-2by998twmg8"><div class="ldio-yzaezf3dcmj">
        <div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div><div></div>
        </div></div>
        <div class="loading-text">Loading</div>
        </loading>
        <router-view v-slot="{ Component }" :NewPermissions="props.NewPermissions" v-model="theme">
          <!-- <transition
            :name="transitionName"
            mode="out-in"
            :duration="500"
          > -->
          <!-- <transition
            name="fade"
            mode="out-in"
            :duration="300"
          >
            <component :is="Component" />
          </transition> -->
          <component :is="Component" />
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
import Loading from 'vue-loading-overlay';
import 'vue-loading-overlay/dist/css/index.css';
// Hook initialization for dialog, message, and router functionalities
const dialog = useDialog();
const message = useMessage();
const router = useRouter();
// Dynamic theming support
const theme = inject('theme')
const props = defineProps(['NewPermissions']);
// Inject placement setting from parent or other providers
const placement = inject('placement');
const ModStatus = inject('ModStatus');
const isMenuDisable = ref(false)
provide('isMenuDisable', isMenuDisable)

const isLoading = ref(false)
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
router.beforeEach((to, from, next) => {
  isLoading.value = true; // Start loading
  // console.log('Start loading')
  isMenuDisable.value = true
  next();
});
router.afterEach(() => {
  setTimeout(() => { // Optionally add a timeout for better UX
    isLoading.value = false; // Stop loading
    isMenuDisable.value = false
    // console.log('Stop loading')
  }, 500); // Adjust time based on your needs
});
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
@import url('https://fonts.googleapis.com/css2?family=Saira+Condensed:wght@100;200;300;400;500;600;700;800;900&display=swap');
.title{
  align-self: center;
  font-weight: bold;
  font-size: 30px;
  font-family: "Saira Condensed", sans-serif;
  font-weight: 700;
  font-style: normal;  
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

@keyframes ldio-yzaezf3dcmj {
  0% { opacity: 1 }
  100% { opacity: 0 }
}
.ldio-yzaezf3dcmj div {
  left: 94px;
  top: 48px;
  position: absolute;
  animation: ldio-yzaezf3dcmj linear 1s infinite;
  background: #ffda78;
  width: 12px;
  height: 24px;
  border-radius: 6px / 12px;
  transform-origin: 6px 52px;
}.ldio-yzaezf3dcmj div:nth-child(1) {
  transform: rotate(0deg);
  animation-delay: -0.9166666666666666s;
  background: #ffda78;
}.ldio-yzaezf3dcmj div:nth-child(2) {
  transform: rotate(30deg);
  animation-delay: -0.8333333333333334s;
  background: #ffda78;
}.ldio-yzaezf3dcmj div:nth-child(3) {
  transform: rotate(60deg);
  animation-delay: -0.75s;
  background: #ffda78;
}.ldio-yzaezf3dcmj div:nth-child(4) {
  transform: rotate(90deg);
  animation-delay: -0.6666666666666666s;
  background: #ffda78;
}.ldio-yzaezf3dcmj div:nth-child(5) {
  transform: rotate(120deg);
  animation-delay: -0.5833333333333334s;
  background: #ffda78;
}.ldio-yzaezf3dcmj div:nth-child(6) {
  transform: rotate(150deg);
  animation-delay: -0.5s;
  background: #ffda78;
}.ldio-yzaezf3dcmj div:nth-child(7) {
  transform: rotate(180deg);
  animation-delay: -0.4166666666666667s;
  background: #ffda78;
}.ldio-yzaezf3dcmj div:nth-child(8) {
  transform: rotate(210deg);
  animation-delay: -0.3333333333333333s;
  background: #ffda78;
}.ldio-yzaezf3dcmj div:nth-child(9) {
  transform: rotate(240deg);
  animation-delay: -0.25s;
  background: #ffda78;
}.ldio-yzaezf3dcmj div:nth-child(10) {
  transform: rotate(270deg);
  animation-delay: -0.16666666666666666s;
  background: #ffda78;
}.ldio-yzaezf3dcmj div:nth-child(11) {
  transform: rotate(300deg);
  animation-delay: -0.08333333333333333s;
  background: #ffda78;
}.ldio-yzaezf3dcmj div:nth-child(12) {
  transform: rotate(330deg);
  animation-delay: 0s;
  background: #ffda78;
}
.loadingio-spinner-spinner-2by998twmg8 {
  width: 200px;
  height: 200px;
  display: inline-block;
  overflow: hidden;
  background: rgba(255, 255, 255, 0);
}
.ldio-yzaezf3dcmj {
  width: 100%;
  height: 100%;
  position: relative;
  transform: translateZ(0) scale(1);
  backface-visibility: hidden;
  transform-origin: 0 0; /* see note above */
}
.ldio-yzaezf3dcmj div { box-sizing: content-box; }
.loading-text {
  font-size: 25px;
  text-align: center;
  font-family: "Saira Condensed", sans-serif;
  font-weight: 700;
  font-style: normal;  
}
</style>
