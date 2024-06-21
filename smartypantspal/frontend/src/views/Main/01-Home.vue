<template>
  <div class="Main">
    <!-- <h1>Intelligent Tutoring System</h1> -->
    <div class="container">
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
        <div class="cell size-10"></div>
        <div class="cell size-12 blue"></div>
      </div>
    </div>
  </div>  
</template>

<style scoped>
/* .Main {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}*/

/* 參考影片:https://youtu.be/uQNpr09UOAY?si=l8pN74ZTMDhJdmZc */
.Main {
  background-color: #1a2b34;
  margin: 0;
  padding-top: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  
}
h1 {
  margin: 0; /* 移除默认的 margin */
}
.container{
  position: relative;
  width: 95dvw;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow: hidden;
}
.container::before{
  position: absolute;
  content: "";
  width: 50%;
  height: 100%;
  background: #EA5E5E;
  opacity: .2
}
.container:hover {
  border: 1px solid white;
}

.container::before{
  content: '';
  position: absolute;
  width:50%;
  height:100%;
}

.row{
  justify-content: center;
  height: 1dvh;
  display: flex;
  gap: 1dvh;
}

.cell{
  height: 100%;
  width: calc(var(--size, 2)*10px);
  background-color: rgb(68, 84, 92);
  border-radius: 100px;
}

.cell.size-4{--size: 4;}
.cell.size-6{--size: 6;}
.cell.size-8{--size: 8;}
.cell.size-10{--size: 10;}
.cell.size-12{--size: 10;}
.cell.size-14{--size: 10;}
.cell.size-16{--size: 10;}
.cell.size-18{--size: 10;}
.cell.size-20{--size: 10;}


.cell.red{ background-color: #EA5E5E;}
.cell.yellow{ background-color: #F7BA3E;}
.cell.blue{ background-color: #56B3B4;}
.cell.purple{ background-color: #BF85BF;}
.cell.gray{ background-color: #334651;}
</style>
