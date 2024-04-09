<template>
  <n-space item-style="display: flex; align-items: center;">
    <n-statistic  tabular-nums>
      <n-countdown
        :render="renderCountdown"
        :duration="60 * 1000"
        :active="active"
        @finish="handleCountdownFinish" 
      />
    </n-statistic>
    
      </n-space>
</template>
 
<script setup>
import { ref, defineProps } from 'vue';
  
// 使用 defineProps 在 setup 中定? props
const props = defineProps({
  active: Boolean
  });

const emit = defineEmits(['countdown-finished']);

const handleCountdownFinish = () => {
  emit('countdown-finished'); // ?倒???束?，?出自定?事件
};
// 定?渲染倒??的函?
const renderCountdown = ({ hours, minutes, seconds }) => {
  return `Time: ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};
  </script>

<style>
 
</style>