<template>
    <!-- Menu component with Naive UI NMenu -->
    <div>
        <div v-if="isMenuVisible" :style="{ fontSize: fontSize + 'px' }">
            <n-menu v-model:value="activeKey" mode="horizontal" :options="menuOptions" responsive />
        </div>
        <div v-else-if="!isMenuVisible" :style="{ fontSize: fontSize + 'px' }">
            <n-dropdown trigger="click" :options="menuOptions" :show-arrow="false" placement="bottom-start">
                <n-popover trigger="hover" placement="left-start" :disabled="!isMenuDisable">
                    <template #trigger>
                        <n-button :disabled="isMenuDisable">
                            <template #icon>
                                <n-icon>
                                    <menus />
                                </n-icon>
                            </template>
                            Menu
                        </n-button>
                    </template>
                    <span v-if="isMenuDisable">載入中</span>
                </n-popover>
            </n-dropdown>
        </div>
    </div>
</template>

<script setup>
// Import necessary functions and components from Vue
import { h, onMounted, onUnmounted, ref, watch, onBeforeMount, inject } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { NMenu, NIcon } from 'naive-ui';
import {
    HomeOutline as HomeIcon,
    Build as BuildIcon,
    PersonCircleOutline as personIcon,
    LogOutOutline as LogOutIcon,
    PeopleOutline as PeopleIcon,
    PodiumOutline as Podium,
    TrendingUpSharp as TrendingUp,
    TerminalOutline as Terminal,
    LibraryOutline as Library,
    BookOutline as Book,
    Menu as menus,
    ColorPaletteOutline as ThemeIcon,
    ColorWandOutline as FontIcon,
} from '@vicons/ionicons5';
import axios from 'axios';
import { logoutAPI } from '@/config/ApiRoutes';
// Set up router
const route = useRouter();
const windowWidth = inject('windowWidth');
const isMenuVisible = inject('isMenuVisible');
const theme = inject('theme');
// Define reactive variables and props
const activeKey = ref('');
const props = defineProps(['NewPermissions']);
// Define function to render icons
const renderIcon = (icon) => () => h(NIcon, null, { default: () => h(icon) });
const isMenuDisable = inject('isMenuDisable');
const fontSize = inject('fontSize')


// Define menu options with links and icons
const menuOptions = ref([
  {
    label: () => h(
      RouterLink,
      { to: { name: "Home" } },
      { default: () => '首頁' }
    ),
    key: 'Home',
    icon: renderIcon(HomeIcon)
  },
  {
    label: () => h(
      RouterLink,
      { to: { name: "history" } },
      { default: () => '測驗系統' }
    ),
    key: 'test',
    show: false, 
    icon: renderIcon(Book)
  },
  {
    label: () => h(
      RouterLink,
      { to: { name: "record" } },
      { default: () => '練習系統' }
    ),
    key: 'practice',
    show: true, 
    icon: renderIcon(Library)
  },
  {
    label: () => h(
      RouterLink,
      { to: { name: "analize" } },
      { default: () => 'Data Analysis' }
    ),
    key: 'analize',
    show: false, 
    icon: renderIcon(TrendingUp)
  },
  {
    label: () => h(
      RouterLink,
      
      { to: { name: "manage" } },
      { default: () => 'Backend System' }
    ),
    key: 'manage',
    // show: props.NewPermissions.isboss.value,
    show: false, 
    icon: renderIcon(Terminal)
  },
  {
    label: () => h(
      RouterLink,
      { to: { name: "class" } },
      { default: () => '教師系統' }
    ),
    key: 'class',
    // show: props.NewPermissions.isboss.value,
    show: true, 
    icon: renderIcon(Podium)
  },
  {
    label:String(props.NewPermissions.name.value),
    key: 'std',
    icon: renderIcon(PeopleIcon),
    // show: false, 
    children: [
      {
        label: () => h(
          RouterLink,
          { to: { name: "UserDashbroad" } },
          { default: () => "User Dashboard" }
        ),
        key: "UserDashbroad",
        show: false, 
        icon: renderIcon(personIcon),
      },
      {
        label: () => h(
          RouterLink,
          { to: { name: "setting" } },
          { default: () => "Settings" }
        ),
        key: "setting",
        show: false, 
        icon: renderIcon(BuildIcon),
      },
      {
        label: () => h(
          'div',
          {
            onClick: changeTheme,
          },
          { default: () => "變更主題" }
        ),
        key: "changeTheme",
        icon: renderIcon(ThemeIcon),
      },
      {
        label: '字體縮放',
        key: 'font',
        icon: renderIcon(FontIcon),
        children: [
        {
          label: () => h(
            'div',
            {
              onClick: large,
            },
            { default: () => "放大" }
          ),
        },
        {
          label: () => h(
            'div',
            {
              onClick: small,
            },
            { default: () => "縮小" }
          ),
        },
        ]
    },
    {
        label: () => h(
          'div',
          {
            onClick: logout,
          },
          { default: () => "登出" }
        ),
        key: "logout",
        icon: renderIcon(LogOutIcon),
      },
    ]
  }
]);
watchEffect(() => {
    if (!isMenuVisible.value) {
        menuOptions.value[6].show = true;
    } else {
        menuOptions.value[6].show = false;
    }
});
// Define logout function
const logout = async () => {
    try {
        // Wait for Axios POST request to complete
        const response = await axios.post(logoutAPI, {}, { withCredentials: true });
        // Logic after API call completion and success
        const logstatus = false;
        route.push({ name: 'Login' }); //direct to Login page
    } catch (error) {
        // Handle error if request fails
        message.error('處理過程發生錯誤:登出失敗');
    }
};

const changeTheme = async () => {
    theme.value = !theme.value
};
const large = async () => {
  if(fontSize.value < 20){
    fontSize.value += 5;
  }
}
const small = async () => {
  if(fontSize.value >12 ){
    fontSize.value -= 5;
  }
}

onBeforeMount(() => {
    // Get the current route name and assign it to activeKey
    activeKey.value = route.currentRoute.value.name;
});

onMounted(() => {
    const handleResize = () => {
        windowWidth.value = window.innerWidth;
    };
    window.addEventListener('resize', handleResize);
    watch(windowWidth, (newWidth) => {
        if (newWidth >= 1380) {
            isMenuVisible.value = true;
        } else {
            isMenuVisible.value = false;
        }

        handleResize();
    });

    const routeKeyMappings = [
        { regex: /^\/main\/home/, key: 'Home' },
        { regex: /^\/main\/test\/*/, key: 'test' },
        { regex: /^\/main\/practice\/*/, key: 'practice' },
        { regex: /^\/main\/analize/, key: 'analize' },
        { regex: /^\/main\/manage/, key: 'manage' },
        { regex: /^\/main\/class/, key: 'class' },
        { regex: /^\/main\/userdashbroad/, key: 'UserDashbroad' },
        { regex: /^\/main\/setting/, key: 'setting' },
        { regex: /^\/main\/logout/, key: 'logout' },
        { regex: /^\/main\/theme/, key: 'theme' },
    ];

    watchEffect(() => {
        const fullPath = route.currentRoute.value.fullPath;

        // Use regular expression to match fullPath
        const matchedMapping = routeKeyMappings.find((mapping) => mapping.regex.test(fullPath));
        if (matchedMapping && matchedMapping.key !== activeKey.value) {
            activeKey.value = matchedMapping.key;
        }
    });

    // watchEffect(() => {
    //   const newRouteName = route.currentRoute.value.name;

    //   if (newRouteName !== activeKey.value) {
    //     if(newRouteName == 'question' || newRouteName == 'Detail'){
    //       activeKey.value = 'history'
    //     }
    //     else if(newRouteName == 'record' || newRouteName == 'quiz'){
    //       activeKey.value = 'record'
    //     }
    //     else{
    //       activeKey.value = route.currentRoute.value.name;
    //     }
    //   }
    // });

    onUnmounted(() => {
        window.removeEventListener('resize', handleResize);
    });
});

watch(fontSize, (newSize) => {
    document.documentElement.style.setProperty('--global-font-size', `${newSize}px`);
});
// Set up event listeners and DOM manipulations on component mount
onMounted(() => {
    document.documentElement.style.setProperty('--global-font-size', `${fontSize.value}px`);
});

</script>

<style scoped>
:root {
    --global-font-size: 16px;
}
:deep().n-menu, .n-button, .n-popover, .n-icon {
    font-size: var(--global-font-size);
}
</style>
