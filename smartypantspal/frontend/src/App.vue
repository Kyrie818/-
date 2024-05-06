<template>
  <div class="app">
    <n-config-provider :theme="theme" :theme-overrides="themeOverrides">
      <n-loading-bar-provider :to="loadingBarTargetRef"
      container-style="position: absolute;">
        <n-message-provider :placement="placement">
          <n-dialog-provider>
            <RouterView :placement="placement" style="height: 100vh;" v-model="newtheme" @PermissionsUpdate="UpdatePermissions" :NewPermissions="PermissionsRef"></RouterView>
          </n-dialog-provider>
        </n-message-provider>
      </n-loading-bar-provider>
    </n-config-provider>
  </div>
</template>

<script setup>
// Import necessary functions and components from Vue
import { provide, ref, onMounted, watchEffect } from 'vue';
// import { useStore } from 'vuex';
// Import dark theme from Naive UI and theme overrides from JSON files
import { darkTheme } from 'naive-ui';
import darkthemeOverrides from './assets/naive-ui-dark-theme-overrides.json';
import lightthemeOverrides from './assets/naive-ui-light-theme-overrides.json';
// const store = useStore();
// Define reactive variables for theme and theme overrides
const newtheme = ref()
const theme = ref(darkTheme);
const PermissionsRef = {isboss: ref(false), name: ref()};
const placement = ref("top");
const time = ref(60*1000)
const loadingBarTargetRef = ref(void 0)
provide('time', time);
provide('placement', placement);
provide('loadingBarTargetRef', loadingBarTargetRef)
let themeOverrides = darkthemeOverrides;
// const UpdatePermissions = (value)=>{
//   console.log('login.vue send:',value)
//   PermissionsRef.value = value
//   console.log('set PermissionsRef to:', PermissionsRef.value)
// }
const UpdatePermissions = (value) => {
  // console.log('login.vue send:', value)
  // console.log('value.isboss', value.isboss)
  localStorage.setItem('permissions', value.isboss)
  localStorage.setItem('UseraName', value.name)
  PermissionsRef.isboss.value = value.isboss
  PermissionsRef.name.value = value.name
  // console.log('set PermissionsRef to:', PermissionsRef)
}
// Define function to handle theme change event
// const themeChange = (ChangeFlag) => {
//   // console.log('ChangeFlag', ChangeFlag);
//   switchTheme(ChangeFlag);
// };

// Define function to switch between light and dark themes
const switchTheme = (value) => {
  if (value) {
    // Switch to light theme
    theme.value = null;
    themeOverrides = null;
    // console.log("value", value)
    localStorage.setItem('theme', value)
    // Uncomment the following line to use light theme overrides
    // themeOverrides = lightthemeOverrides;
    document.body.classList.remove('dark-theme');
    document.body.classList.add('light-theme');
  } else {
    // Switch to dark theme
    theme.value = darkTheme;
    // console.log("value", (value))
    localStorage.setItem('theme', value)
    themeOverrides = darkthemeOverrides;
    document.body.classList.remove('light-theme');
    document.body.classList.add('dark-theme');
  }
};
 

onMounted(() => { 
  const savedPermissions = localStorage.getItem('permissions')
  const savedName = localStorage.getItem('UseraName')
  // console.log(savedPermissions, savedName)
  if (savedPermissions !== null && savedName !== null ) {
    PermissionsRef.isboss.value = JSON.parse(savedPermissions)
    PermissionsRef.name.value = JSON.parse(savedName)
    // console.log( PermissionsRef.isboss.value, PermissionsRef.name.value)
  } 
  const savedTheme = localStorage.getItem('theme')
  // console.log("savedTheme",savedTheme)
  if (savedTheme !== undefined && savedTheme !== null ) {
    newtheme.value = JSON.parse(savedTheme)
    // console.log('newtheme.value:', newtheme.value)
    // console.log('savedTheme:', savedTheme.value)
  } 
  const savedTime = localStorage.getItem('time')
  if (savedTime !== undefined && savedTime !== null ) {
    // console.log(`App.vue saved time ${JSON.parse(savedTime)}`)
    time.value = JSON.parse(savedTime)
  } 
  watchEffect(() => {
    // console.log(newtheme.value)
    if(newtheme.value != undefined){
      switchTheme(newtheme.value)
    }
    if(time.value != undefined && time.value !== null){
      // console.log(`App.vue time ${time.value}`)
      localStorage.setItem('time', time.value)
    }
    // console.log("placement:",placement.value)
  });
})
</script>
<style >
.app{
  height: 100vh; 
  flex-direction: column;
  display: flex ;

}
 
</style>