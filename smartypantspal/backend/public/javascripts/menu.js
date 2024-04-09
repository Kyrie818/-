var contextMenu  = new tui.ContextMenu(document.querySelector('#menu'));
contextMenu.register('.target', onClick, [
    {title: '查看註解'},
    {separator: true},
    {title: '無', disable: true},
    {title: '無', disable: true}
]);
var note=""
var row,col
document.oncontextmenu = function(ev) { //取得目前滑鼠右鍵的欄位object 
  console.log(ev)
    if(ev.target.className=="target"){ //當該目標 class="target" 時抓取

        note=ev.target.dataset.note//抓取註解內容
        row=ev.target.parentElement.rowIndex //此欄位的列
        col=ev.target.cellIndex//此欄位的行
    }
   
    //console.log(target.parentElement.rowIndex)
    // console.log(target.cellIndex)
    // console.log(ev.target.dataset.note)
}
function opennote(){
    $('#tablenote').modal('show');
    let text = document.getElementById('notetext'); //抓取modal裡面的輸入框
    text.value =note//將輸入框值 設定為 note
}
function setnote(){
    let text = document.getElementById('notetext'); //取得modal 裡的輸入框
    var tab=document.getElementById("exceltable");  //取得table 
    var myrow=tab.rows[row].cells[col]  //取得在這個table裡的某行某列(右鍵取得的)
  
    var corner1 = myrow.getElementsByClassName("corner") //欄位下的屬性class  corner
    if(corner1[0]!=undefined){//如果已經存在 先把他刪除
       
      myrow.removeChild(corner1[0]);
    
    }
    var str = document.createElement('div'); //創造一個div
    str.setAttribute('class','corner');    //設定他屬性
    if (text.value==""){//註解空白的話隱藏起來 
      str.style.display="none"; 
    }else{
      str.style.display="block";
    }
    tab.rows[row].cells[col].setAttribute("data-note",text.value); //更新原本在data-note裡面的內容   
    tab.rows[row].cells[col].appendChild(str); //把這個div 加到子節點
  }
function onClick(Event, cmd) {
 
  
     if(cmd=="查看註解"){
        opennote()
     }
 
}

