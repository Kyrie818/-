<template>
    <!-- Menu component with Naive UI NMenu -->
    <div class="dropdown-container" v-if="isMenuVisible">
        <n-dropdown trigger="click" :options="menuOptions" @select="handleSelect">
            <n-button v-model:value="activeKey" text size="large" :render-icon="renderIcon(PeopleIcon)">{{ props.NewPermissions.name.value }}</n-button>
        </n-dropdown>
    </div>
</template>

<script setup>
// Import necessary functions and components from Vue
import { h, onMounted, onUnmounted, ref, watch } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { NIcon } from 'naive-ui';
import { Build as BuildIcon, PersonCircleOutline as personIcon, LogOutOutline as LogOutIcon, PeopleOutline as PeopleIcon, ColorPaletteOutline as ThemeIcon, } from '@vicons/ionicons5';
import axios from 'axios';
import { logoutAPI } from '@/config/ApiRoutes';
// Set up router
const route = useRouter();
const windowWidth = ref(window.innerWidth);
const isMenuVisible = ref(window.innerWidth >= 1380);
const showSubMenu = ref(!isMenuVisible.value);
// Define reactive variables and props
const activeKey = ref('');
const isMobile = ref(window.innerWidth < 768);

const props = defineProps(['NewPermissions']);
// Define function to render icons
const renderIcon = (icon) => () => h(NIcon, null, { default: () => h(icon) });
// Define menu options with links and icons
const menuOptions = ref([
    {
        label: () => h(RouterLink, { to: { name: 'UserDashbroad' } }, { default: () => 'User Dashboard' }),
        key: 'UserDashbroad',
        show: false,
        icon: renderIcon(personIcon),
    },
    {
        label: () => h(RouterLink, { to: { name: 'setting' } }, { default: () => 'Settings' }),
        key: 'setting',
        show: false,
        icon: renderIcon(BuildIcon),
    },
    {
        label: '登出',
        key: 'logout',
        icon: renderIcon(LogOutIcon),
    },
    {
        label: '變更主題',
        key: 'theme',
        icon: renderIcon(ThemeIcon),
    },
]);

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

    onUnmounted(() => {
        window.removeEventListener('resize', handleResize);
    });
});

// Define logout function
const logout = async () => {
    try {
        // Wait for Axios POST request to complete
        const response = await axios.post(logoutAPI, {}, { withCredentials: true });
        // Logic after API call completion and success
        route.push({ name: 'Login' }); //direct to Login page
    } catch (error) {
        message.error('處理過程發生錯誤:登出失敗');
    }
};

const theme = () => {
    theme.value = !theme.value;
    message.info('Theme Changed');
    message.info("This change won't save.");
};

const handleSelect = (key) => {
    if (key == 'logout') {
        logout();
    } else {
        activeKey.value = key;
    }
};
watchEffect(() => {
    const newRouteName = route.currentRoute.value.name;
    if (newRouteName !== activeKey.value) {
        activeKey.value = null;
    }
});
</script>
<style>
/* CSS */
.dropdown-container {
    display: flex;
    justify-content: center;
    align-items: center;
}
</style>
