// This page is the main interface of the practice system, including a side menu (used for navigation) and a main
content area (displaying different content based on routing). // The side menu and
main content area support scrolling to reveal more content. Page functions include viewing questions and answers,
displaying scores, etc.

<template>
    <div class="Main">
        <!-- Vertical spacing for layout -->
        <n-space vertical>
            <n-layout has-sider>
                <n-layout-sider  ref="sider" bordered collapse-mode="transform" :collapsed-width="0" :width="250" 
                    class="Content" v-model:collapsed="isCollapsed">
                    <!-- SideMenu component for navigation -->
                    <SideMenu v-model:QuestionObj="QuestionObj" v-model:AnswerObj="AnswerObj"
                        v-model:totalScoreForChoiceQuestions="totalScoreForChoiceQuestions"
                        v-model:class_options="class_options" v-model:type_options="type_options"
                        :NewPermissions="props.NewPermissions"></SideMenu>
                </n-layout-sider>
                <n-layout  content-class="Content" :style="{ height: 'calc(100vh - 54px)', overflowY: 'auto'}" :native-scrollbar="false" >
                    <n-button ref="btn" strong secondary v-if="isMobile" type="info" @click = "sidestrl"> 
                        <n-icon v-if="!isCollapsed">
                            <MenuIconClose />
                        </n-icon>
                        {{sidebarStatus}}
                        <n-icon v-if="isCollapsed">
                            <MenuIconOpen />
                        </n-icon>
                    </n-button>
                    <!-- <n-scrollbar> -->
                    <!-- RouterView for dynamic content based on routing -->
                    <RouterView :NewPermissions="props.NewPermissions" v-model:QuestionObj="QuestionObj"
                        v-model:AnswerObj="AnswerObj" v-model:class_options="class_options"
                        v-model:type_options="type_options" @update:totalScoreForChoiceQuestions="handleScoreUpdate">
                    </RouterView>
                    <!-- </n-scrollbar> -->
                </n-layout>
            </n-layout>
        </n-space>
    </div>
</template>

<script setup>
import SideMenu from '@/components/test/SideMenu.vue';
import { ref, onBeforeUnmount, onMounted, provide } from 'vue';
import { CaretForwardSharp as MenuIconOpen,
    CaretBackSharp as MenuIconClose
} from '@vicons/ionicons5';
// 新增側邊欄引用
const sider = ref(null);
const btn = ref(null);
const isCollapsed = ref(false)
const isMobile = ref(false)
const QuestionObj = ref([]);
const AnswerObj = ref([]);
const class_options = ref();
const type_options = ref();
const sidebarStatus = computed(()=>{return isCollapsed.value==true?"展開":"關閉"})
const currentIndex = ref(0); // Index of the currently displayed question
provide('currentIndex', currentIndex);
const answeredQuestions = ref(new Set());
provide('answeredQuestions', answeredQuestions);
const bothSelected = ref(false);
provide('bothSelected', bothSelected);
let totalScoreForChoiceQuestions = ref('');

// Function to handle score updates from child components
const handleScoreUpdate = (newScore) => {
    totalScoreForChoiceQuestions.value = newScore;
};
const sidestrl = () => {
    isCollapsed.value = !isCollapsed.value;
};
// Define props to receive NewPermissions from parent component
const props = defineProps(['NewPermissions']);
const recordData = ref(null);
provide('recordData', recordData);

// 點擊外部處理函數
const handleClickOutside = (event) => {
   
  // 如果側邊欄已折疊或在電腦端則不處理
  if (isCollapsed.value || window.innerWidth >= 768) return
  
  // 獲取側邊欄容器元素（根據 Naive UI 的 DOM 結構可能需要調整）
  const siderEl = sider.value.$el
  
  // 檢查點擊的元素是否在側邊欄內
  const isInsideSider = siderEl.contains(event.target);

  // 檢查點擊的元素是否是 n-select 內部的下拉選單
  const isInsideDropdown = event.target.closest('.n-select-menu');
  
  const btnEl = btn.value.$el
  // 檢查點擊的元素是否在側邊欄內
  const isBtn = btnEl.contains(event.target);

  // 如果在外部且側邊欄展開狀態，則折疊
  if (!isInsideSider && !isInsideDropdown && !isBtn  && !isCollapsed.value) {
    isCollapsed.value = true;
  }
}

// 檢測頁面寬度
function updateSiderState() {
    isCollapsed.value = window.innerWidth < 768 // 例如小於768的寬度自動關閉
    isMobile.value = isCollapsed.value
}

onMounted(() => {
    updateSiderState()
    // 監聽視窗大小變化
    window.addEventListener('resize', updateSiderState)
    window.addEventListener('mousedown', handleClickOutside)
})
// 移除監聽器避免資源泄漏
onBeforeUnmount(() => {
    window.removeEventListener('resize', updateSiderState)
    window.removeEventListener('mousedown', handleClickOutside)
})


</script>