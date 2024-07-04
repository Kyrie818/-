<template>
  <n-layout>
    <n-layout-header></n-layout-header>
    <n-layout-content>
      <div class="Main">
        <!-- <div ref="container" class="container">
          <div class="row">
            <div class="cell size-6 red"></div>
            <div class="cell size-2"></div>
            <div class="cell size-10 yellow"></div>
            <div class="cell size-6"></div>
            <div class="cell size-10"></div>
            <div class="cell size-6 blue"></div>
          </div>
          <div class="row">
            <div class="cell size-6 red"></div>
            <div class="cell size-2"></div>
            <div class="cell size-10 yellow"></div>
            <div class="cell size-6"></div>
            <div class="cell size-10 yellow"></div>
            <div class="cell size-10"></div>
            <div class="cell size-6 blue"></div>
          </div>
          <div class="row">
            <div class="cell size-6 red"></div>
            <div class="cell size-2"></div>
            <div class="cell size-6 blue"></div>
            <div class="cell size-10 yellow"></div>
            <div class="cell size-6"></div>
            <div class="cell size-10"></div>
            <div class="cell size-6 blue"></div>
          </div>
          <div class="row">
            <div class="cell size-14 red"></div>
            <div class="cell size-8"></div>
            <div class="cell size-6 blue"></div>
            <div class="cell size-18 yellow"></div>
            <div class="cell size-6"></div>
            <div class="cell size-10 red"></div>
            <div class="cell size-12 invisible"></div>
          </div>
          <div class="row">
            <div class="cell size-6 red"></div>
            <div class="cell size-2"></div>
            <div class="cell size-6 blue"></div>
            <div class="cell size-10 yellow"></div>
            <div class="cell size-6"></div>
            <div class="cell size-10"></div>
            <div class="cell size-6 blue"></div>
          </div>
          <div class="row">
            <div class="cell size-6 red"></div>
            <div class="cell size-2"></div>
            <div class="cell size-6 blue"></div>
            <div class="cell size-10 yellow"></div>
            <div class="cell size-6"></div>
            <div class="cell size-10"></div>
            <div class="cell size-6 blue"></div>
          </div>
          <div class="row">
            <div class="cell size-6 red"></div>
            <div class="cell size-2"></div>
            <div class="cell size-6 blue"></div>
            <div class="cell size-10 yellow"></div>
            <div class="cell size-6"></div>
            <div class="cell size-10"></div>
            <div class="cell size-6 blue"></div>
          </div>
          <div class="row">
            <div class="cell size-6 red"></div>
            <div class="cell size-2"></div>
            <div class="cell size-6 blue"></div>
            <div class="cell size-10 yellow"></div>
            <div class="cell size-6"></div>
            <div class="cell size-10"></div>
            <div class="cell size-6 blue"></div>
          </div>
          <div class="row">
            <div class="cell size-6 red"></div>
            <div class="cell size-2"></div>
            <div class="cell size-6 blue"></div>
            <div class="cell size-10 yellow"></div>
            <div class="cell size-6"></div>
            <div class="cell size-10"></div>
            <div class="cell size-6 blue"></div>
          </div>
        </div> -->
        <h1 class="slogn">Intelligent tutoring system</h1>
      </div>
    </n-layout-content>
  </n-layout>
</template>

<script setup>
import { onMounted, ref } from 'vue';

const container = ref(null);

onMounted(() => {
  const containerElement = container.value;
  if (containerElement) {
    const cloneContainer = containerElement.cloneNode(true);
    cloneContainer.classList.add('duplicate');
    containerElement.append(cloneContainer);

    containerElement.addEventListener('click', () => {
      containerElement.classList.add('slide', 'no-load');
      const rows = containerElement.querySelectorAll('.row');
      const lastRow = rows[rows.length - 1];
      lastRow.addEventListener('animationend', () => {
        containerElement.classList.remove('slide');
      });
    });
  }
});
</script>

<style scoped>
body {
  background: #1A2B34;
  margin: 0;
  padding-top: 25px;
  padding-left: 25px;
}

.Main {
  margin: 0;
  padding: 50px;
  display: flex;
  align-items: flex-start;
  align-items: center;
  flex-direction: row;
  justify-content: center;
}
.slogn {
  padding-left: 50px;
  align-self: flex-start;
  display: flex;
  flex-direction: row;
  font-size: 85px;
}
.container {
  position: relative;
  width: 650px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow: hidden;
}

.row {
  height: 10px;
  display: flex;
  justify-content: center;
  gap: 10px;
  translate: var(--offset);
}

:not(.duplicate) > .row {
  animation: load-row 1s calc(var(--delay) * 100ms + 500ms) forwards;
}

.container.no-load:not(.slide) .row {
  animation: none;
  translate: 0;
}

.cell {
  height: 100%;
  width: calc(var(--size, 2) * 10px);
  background-color: #465862;
  border-radius: 1000px;
}

.cell.size-2 { --size: 2; }
.cell.size-3 { --size: 3; }
.cell.size-4 { --size: 4; }
.cell.size-5 { --size: 5; }
.cell.size-6 { --size: 6; }
.cell.size-7 { --size: 7; }
.cell.size-8 { --size: 8; }
.cell.size-9 { --size: 9; }
.cell.size-10 { --size: 10; }
.cell.size-12 { --size: 12; }
.cell.size-14 { --size: 14; }
.cell.size-16 { --size: 16; }
.cell.size-18 { --size: 18; }
.cell.size-20 { --size: 20; }

.cell.blue { background-color: #56B3B4; }
.cell.red { background-color: #EA5E5E; }
.cell.yellow { background-color: #F7BA3E; }
.cell.purple { background-color: #BF85BF; }
.cell.invisible { background-color: #1A2B34; }

.row:nth-child(1) { --delay: 1; --offset: 150px; }
.row:nth-child(2) { --delay: 2; --offset: -100px; }
.row:nth-child(3) { --delay: 3; --offset: 200px; }
.row:nth-child(4) { --delay: 4; --offset: -100px; }
.row:nth-child(5) { --delay: 5; --offset: 200px; }
.row:nth-child(6) { --delay: 6; --offset: -50px; }
.row:nth-child(7) { --delay: 7; --offset: 150px; }
.row:nth-child(8) { --delay: 8; --offset: -100px; }
.row:nth-child(9) { --delay: 9; --offset: 50px; }
.row:nth-child(10) { --delay: 10; --offset: -150px; }
.row:nth-child(11) { --delay: 11; --offset: 150px; }
.row:nth-child(12) { --delay: 12; --offset: 250px; }
.row:nth-child(13) { --delay: 13; --offset: -250px; }
/*.row:nth-child(2n-1) { --offset: -150px; }
.row:nth-child(2n) { --offset: 150dvw; }*/
@keyframes load-row {
  100% {
    translate: 0;
  }
}

.container.slide:not(.duplicate) > .row {
  animation: slide 1s calc((var(--delay) - 1) * 100ms ) both;
}

.row:nth-child(2n) {
  --direction: -1;
}

@keyframes slide {
  0% {
    translate: 0;
  }

  100% {
    translate: calc(650px * var(--direction, 1));
  }
}

.container.duplicate {
  position: absolute;
}

.container.duplicate .row {
  translate: 650px;
}

.container.slide .container.duplicate .row {
  animation: slide 1s calc((var(--delay) - 1) * 100ms - 250ms) reverse both;
}

.container.slide .container.duplicate .row:nth-child(2n-1) {
  --direction: -1;
}

.container.slide .container.duplicate .row:nth-child(2n) {
  --direction: 1;
}
</style>
