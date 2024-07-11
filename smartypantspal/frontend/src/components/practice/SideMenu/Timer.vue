<template>
  <n-space item-style="display: flex; align-items: center;">
    <n-statistic  tabular-nums>
      <n-countdown
        :render="renderCountdown"
        :duration="time"
        :active="active"
        @finish="handleCountdownFinish" 
      />
    </n-statistic>
    
      </n-space>
</template>
 
<script setup>
import { ref, defineProps, inject } from 'vue';
import { useRoute } from 'vue-router';
const route = useRoute();
const { id, class: className, sessionRange } = route.params;
const timeData = inject('timeData');
const props = defineProps({
  active: Boolean
});
const newTimeIndex = className + sessionRange;
const found = timeData.value.find(item => item.index === newTimeIndex);
const index = timeData.value.findIndex(item => item.index === newTimeIndex);
let time = found.time;
const emit = defineEmits(['countdown-finished']);
const handleCountdownFinish = () => {
  emit('countdown-finished');
};

const renderCountdown = ({ minutes, seconds }) => {
  timeData.value[index].time = 1000*(minutes*60+seconds)
  return `Remain Time: ${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};
</script>
