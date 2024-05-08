<template>
  <n-space item-style="display: flex; align-items: center;">
    <n-statistic  tabular-nums>
      <n-countdown
        :render="renderCountdown"
        :duration="600*600"
        :active="active"
        @finish="handleCountdownFinish" 
      />
    </n-statistic>
    
      </n-space>
</template>
 
<script setup>
import { ref, defineProps, inject } from 'vue';
// import { useStore } from 'vuex';
// const store = useStore();
const time = inject('time');
const props = defineProps({
  active: Boolean
});
const emit = defineEmits(['countdown-finished']);
const handleCountdownFinish = () => {
  emit('countdown-finished');
};

const renderCountdown = ({ minutes, seconds }) => {
  console.log(`Remaining Time: ${String(minutes).padStart(2, '0')}m:${String(seconds).padStart(2, '0')}s`);
  // localStorage.setItem('remainingMinutes', String(minutes));
  // localStorage.setItem('remainingSeconds', String(seconds));
  // store.dispatch('RemainingTime', (minutes*60+seconds));
  time.value = 1000*(minutes*60+seconds)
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
