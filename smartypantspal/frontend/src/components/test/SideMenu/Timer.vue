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
// import { useStore } from 'vuex';
// const store = useStore();
// console.log({"route.params":route.params})
const timeData = inject('timeData');
const props = defineProps({
  active: Boolean
});
const newTimeIndex = className + sessionRange;
const found = timeData.value.find(item => item.index === newTimeIndex);
const index = timeData.value.findIndex(item => item.index === newTimeIndex);
let time = found.time;
// console.log(found)
const emit = defineEmits(['countdown-finished']);
const handleCountdownFinish = () => {
  emit('countdown-finished');
};

const renderCountdown = ({ minutes, seconds }) => {
  // console.log(`Remaining Time: ${String(minutes).padStart(2, '0')}m:${String(seconds).padStart(2, '0')}s`);
  // localStorage.setItem('remainingMinutes', String(minutes));
  // localStorage.setItem('remainingSeconds', String(seconds));
  // store.dispatch('RemainingTime', (minutes*60+seconds))
  // console.log({timeData:timeData});
  timeData.value[index].time = 1000*(minutes*60+seconds)
  return `Remain Time: ${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};//control time display format
// onMounted(() => {
//   const savedMinutes = localStorage.getItem('remainingMinutes');
//   const savedSesonds = localStorage.getItem('remainingSeconds');
//   if ((savedMinutes !== null || savedMinutes !== undefined) && (savedSesonds !== null || savedSesonds !== undefined)) {
//     console.log(parseInt(savedMinutes, 10))
//     console.log(parseInt(savedSesonds, 10))
//     time.value = parseInt(savedMinutes, 10)*60 + parseInt(savedSesonds, 10)
//     console.log(`Loaded time from localStorage: ${time.value}s`);
//     console.log(`Loaded time from localStorage: ${parseInt(savedMinutes, 10)*60 + parseInt(savedSesonds, 10)}s`);
//   }
//   else{
//     time.value = 60*1000
//     console.log(`time is setting to: ${time.value}ms`);
//   }
// });
</script>
