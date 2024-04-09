var imgindex = 0
var img
var imgarray = []
var imglist = []
var textarea = document.getElementsByTagName("textarea");
document.addEventListener('contextmenu', function (e) {
    e.preventDefault();
})
window.onload = function () {
    $.ajax({
        url: "login_check",
        type: 'get',
        error: function (xhr) {
            console.log("error")
        },
        success: function (response) {
            let database_id = response[0]
            let now_id = response[1]
            if (database_id != now_id || response == 'error') {
                window.location.href = '/'
            } else {
                document.getElementById('show_username').innerHTML = ''
                let content = '<i class="fa-sharp fa-solid fa-user"></i>' + " " + response[2]
                document.getElementById('show_username').innerHTML = content
                imgget()
                var Today = new Date();
                document.getElementById('make_day').innerText = "製單日:  " + Today.getFullYear() + "/" + (Today.getMonth() + 1) + "/" + Today.getDate()
            }
        }
    });
    text_area() // 執行item表格於輸入時高度自適應
};

//textarea自適應高度
function text_area() {
    setInterval(() => {
        var reg = 0 //暫存
        var number = 0
        let max = 0
        var int_val0 = 0
        var int_val1 = 0
        for (let i = 0; i < textarea.length; i++) {
            textarea[i].addEventListener('input', function (e) { //監聽item中的textarea
                e.target.style = 'overflow-y:hidden;' //!!!一定要設定這個不然會多加24px!!!
                e.target.scrollTop = 0; //防抖动
                e.target.style.height = e.target.scrollHeight + 'px';

                let change_height = e.target.parentNode.parentNode.querySelectorAll("textarea")
                let target = e.target;
                let parent = target.parentNode.parentNode;
                //抓取現在在哪個節點
                for (let q = 0; q < parent.children.length; q++) {
                    if (target == parent.children[q].children[0]) {
                        number = q;
                    }
                }
                //比較全部item中最高的高度
                for (let q = 0; q < change_height.length - 1; q++) {
                    int_val0 = parseInt(change_height[q].scrollHeight)
                    int_val1 = parseInt(change_height[q + 1].scrollHeight)
                    max = Math.max(reg, int_val0, int_val1)//每個item最大高度
                    reg = max
                }
                //將自適應屬性塞入每個格子中 而target輸入框不用塞入 並判斷target有無小於最大格子高度
                for (let h = 0; h < change_height.length; h++) {
                    if ((h == number - 1) || (e.target.style.height < max + 'px')) {
                        e.target.style.height = max + 'px';
                        continue
                    } else {
                        change_height[h].style.height = '-webkit-fill-available'; //-webkit-fill-available css 自適應屬性
                    }

                }
            })
        }
    }, 1000)
}

//載入表單後自適應表格高度(只有載入時執行)
function input_table_auto_height() {

    // var number = 0
    //查看每個textarea tag需不需要自適應
    for (let i = 1; i < textarea.length; i++) {
        textarea[i].style = 'overflow-y:hidden;' //!!!一定要設定這個不然會多加24px!!!(因為y軸的bar會擠壓導致換行)
        textarea[i].scrollTop = 0; //防抖动

        let change_height = textarea[i].parentNode.parentNode.querySelectorAll("textarea")

        // console.log(change_height)
        //比較row item中最高的高度
        let max = 0
        let reg = 0 //暫存
        for (let q = 0; q < change_height.length - 1; q++) {
            let int_val0 = parseInt(change_height[q].scrollHeight)
            let int_val1 = parseInt(change_height[q + 1].scrollHeight)
            max = Math.max(reg, int_val0, int_val1)//每個item最大高度
            reg = max
        }
        //將自適應屬性塞入每個格子中 而target輸入框不用塞入 並判斷target有無小於最大格子高度
        for (let h = 0; h < change_height.length; h++) {
            // console.log(e.target.style.height, max + 'px')
            if ((textarea[i].style.height < max + 'px')) {
                textarea[i].style.height = max + 'px';
                continue
            } else {
                change_height[h].style.height = '-webkit-fill-available'; //-webkit-fill-available css 自適應屬性
            }
        }
    }

}

// 新增行
function addindex(a) {
    var index1 = 1, index2 = 1, index3 = 1, index4 = 1, index5 = 1, index
    if (a == "item1") {
        let b = 1

        while (b != 0) {
            var c = 0
            $("#item1").find('[data-no=item1]').each(function (e) {
                if (this.value == index1) {
                    index1 = index1 + 1
                    c = 1
                    return false
                }
            })

            if (c == 0) b = 0
        }

        index = index1
    }
    if (a == "item2") {
        let b = 1

        while (b != 0) {
            var c = 0
            $("#item2").find('[data-no=item2]').each(function (e) {
                if (this.value == index2) {
                    index2 = index2 + 1
                    c = 1
                    return false
                }
            })

            if (c == 0) b = 0
        }
        index = index2
    }
    if (a == "item3") {
        let b = 1

        while (b != 0) {
            var c = 0
            $("#item3").find('[data-no=item3]').each(function (e) {
                if (this.value == index3) {
                    index3 = index3 + 1
                    c = 1
                    return false
                }
            })

            if (c == 0) b = 0
        }
        index = index3
    }
    if (a == "item4") {
        let b = 1

        while (b != 0) {
            var c = 0
            $("#item4").find('[data-no=item4]').each(function (e) {
                if (this.value == index4) {
                    index4 = index4 + 1
                    c = 1
                    return false
                }
            })

            if (c == 0) b = 0
        }
        index = index4
    }
    if (a == "item5") {
        let b = 1

        while (b != 0) {
            var c = 0
            $("#item5").find('[data-no=item5]').each(function (e) {
                if (this.value == index5) {
                    index5 = index5 + 1
                    c = 1
                    return false
                }
            })

            if (c == 0) b = 0
        }
        index = index5
    }
    return index
}
var numindex1 = 0, numindex2 = 0, numindex3 = 0, numindex4 = 0, numindex5 = 0;
function numindex(a) {
    let index = 0
    if (a == "item1") {
        numindex1 = numindex1 + 1
        index = numindex1
    }
    if (a == "item2") {
        numindex2 = numindex2 + 1
        index = numindex2
    }
    if (a == "item3") {
        numindex3 = numindex3 + 1
        index = numindex3
    }
    if (a == "item4") {
        numindex4 = numindex4 + 1
        index = numindex4
    }
    if (a == "item5") {
        numindex5 = numindex5 + 1
        index = numindex5
    }
    return index;
}
function addbtn(a) {

    let row = "", index, index2
    index = addindex(a)
    index2 = numindex(a)
    for (var i = 0; i < imgarray.length; i++) {
        row = row + `<td data-newrow="${imgarray[i]}"><textarea ></textarea></td>`
    }
    $('#' + a).append(`<tr data-${a}="${index2}">
                                <td><input type="text" class="text-center" data-no="${a}" value="${index}"></td>
                                <td><textarea ></textarea></td>
                                <td><textarea  ></textarea></td>
                                <td><textarea ></textarea></td>
                                <td><textarea ></textarea></td>
                                <td><textarea ></textarea></td>
                                <td><textarea ></textarea></td>
                                <td><textarea ></textarea></td>
                                ${row}
                             
                            </tr>`)
    $("input[type=text]").change(function () { //編號更改
        if (this.dataset.no != undefined) {
            let datasetttt = this.parentNode.parentNode

            let text = this.value
            let a = 0;
            $('#' + this.dataset.no).find('[data-no=' + this.dataset.no + ']').each(function (e) {
                if (this.value == text) {
                    a = a + 1
                }
            })
            if (a >= 2) {
                alert("號碼重複 請重新輸入!!")
                this.value = addindex(this.dataset.no)
                // datasetttt.dataset[this.dataset.no]=this.value
            }
        }
    });

}
// 新增照片
function addimg() {
    imgindex = imgindex + 1
    img = "img" + imgindex
    imgarray.push(img)
    imglist.push({
        key: img,
        value: ""
    });
    //這邊用 body.innerHTML=body.innerHTML 新增時圖片會出錯 原因不明?
    $("#body1").append(`<td  data-newrow="${img}" style="min-width: 200px;width: 200px">
                                        <button  type="button" data-img="${img}" class="btn btn-primary" onclick="imgbtn(event)">選擇圖片</button>
                                        <button  type="button" data-img="${img}" class="btn btn-danger" onclick="delbtn(event)">刪除</button>
                                        <input type="file"  data-img="${img}" onchange="loadFile(event)" accept="image/png, image/jpeg" style="display: none;">
                                    </td>`)
    $("#body2").append(`<td  data-newrow="${img}" rowspan="2">
                                        <img id="${img}" onclick="openimg(this)" data-img="${img}" style="height: 100px;width: 100%;"  >
                                    </td>`);
    $("#body4").append(`<td  data-newrow="${img}">
                            <input type="text">
                        </td>`)
    $("#body5").append(`<td  data-newrow="${img}">
                            <input type="text">
                        </td>`)
    $("#body6").append(`<td  data-newrow="${img}" >
                                        <input type="text">
                                    </td>`)
    $(".itemtable>.itemlist>tr").each(function () {
        $(this).append(`<td data-newrow="${img}" > </td>`);
    })
    $(".itemtable>.iteminput>tr").each(function () {
        $(this).append(`<td data-newrow="${img}" ><textarea></textarea></td>`);
    })
    $("#item0>tr").append(`<th class="item0 item0_content" data-newrow="${img}" style="min-width: 200px;width: 200px ;max-width:200px;  background-color: #FF8CFF;" contenteditable="true"></th>`

    )
    console.log(imglist)

}
// ###########更改照片  刪除照片#######################################
var imgtest
function loadFile(e) {

    var myimg = e.target.dataset.img


    var aa = document.querySelectorAll("img[data-img=" + myimg + "]")

    var newfile = new File([e.target.files[0]], document.getElementById('idtext').value + "-" + Date.now() + ".jpg", { type: "image/jpeg" });

    let obj = imglist.find((o, i) => {
        if (o.key === myimg) {
            imglist[i] = { key: myimg, value: document.getElementById('idtext').value + "-" + myimg + ".jpg" };
            return true; // stop searching
        }
    });
    console.log(obj)
    imgtest = newfile


    aa[0].src = URL.createObjectURL(newfile);
    aa[0].onload = function () {
        window.URL.revokeObjectURL(this.src);
    }
}
function imgbtn(e) {
    var data = e.target.dataset.img
    console.log(data)
    document.querySelector("input[data-img=" + data + "]").click()
}
Array.prototype.remove = function (val) { //刪除陣列用emp.remove('dsf');
    var index = this.indexOf(val);
    if (index > -1) {
        this.splice(index, 1);
    }
};
// 進入網站 檢查是否為查詢那邊過來的 或者是全新表單#
function imgget() {
    var getUrlString = location.href;

    var url = new URL(getUrlString);
    console.log(url.searchParams.get('id'), '13455')

    //由查詢而來
    if (url.searchParams.get('id') != null) {
        $.ajax({
            url: "api/checkid",
            type: 'get',
            data: {
                id: url.searchParams.get('id'),

            },
            error: function (xhr) {
                console.log("error")
            },
            success: function (response) {
                response_2 = response
                check_input()
                //載入表單

                input_table_auto_height()
                //載入表單後自適應表格高度
            }
        });
    } else {
        //為新增表單
        $('#myModal').modal('show')
    }


}
// ##########上傳之後重新加載表單##########
function updata() {
    var text = document.getElementById('textid').innerText
    $.ajax({
        url: "api/checkid",
        type: 'get',
        data: {
            id: text,

        },
        error: function (xhr) {
            console.log("error")
        },
        success: function (response) {
            response_2 = response
            check_input()
            //載入表單
        }
    });
}
function delbtn(a) {

    let data = a.target.dataset.img
    console.log(data, imgarray, a.target.dataset)
    imgarray.remove(data)
    imglist.some((item, i) => {
        if (item.key == data) {
            imglist.splice(i, 1)
            return true //当内部return true时跳出整个循环
        }
    })
    console.log(imglist)
    document.querySelectorAll("[data-newrow=" + data + "]").forEach(e => e.remove());
}
// 這邊是右鍵選單 刪除行功能

var row, col
var note = ""

document.oncontextmenu = function (ev) { //取得目前滑鼠右鍵的欄位object 
    var myMenu = document.getElementById('myMenu');

    if (ev.target.parentElement.parentNode.parentNode != undefined) {
        if (ev.target.parentElement.parentNode.parentNode.className == "iteminput") {
            // console.log(ev.path[2].dataset )
            // console.log(ev.target.parentNode.parentNode.dataset-item1)
            if (ev.target.parentNode.parentNode.parentNode.id == "item1") {
                console.log("123")
            }
            row = ev.target.parentElement.parentElement.rowIndex
            col = ev.target.parentElement.cellIndex
            console.log(row + "," + col)

            note = ev.target.title
            var oevent = ev;

            //彈出自定義選單

            //設定自定義選單的座標，達到滑鼠右鍵的地方彈出自定義選單
            myMenu.style.left = oevent.clientX + 'px';
            myMenu.style.top = oevent.clientY + 'px';

            myMenu.style.display = 'block';
            //禁用右鍵預設選單
            return false;
        } else {
            myMenu.style.display = 'none';
        }
    } else {
        myMenu.style.display = 'none';
    }


}
document.onclick = function () {
    var myMenu = document.getElementById('myMenu');
    myMenu.style.display = 'none';
}

function deleteRow() {
    document.getElementById('itemtable').deleteRow(row);
}
// ##########註解功能###############
function opennote() {
    $('#tablenote').modal('show');
    let text = document.getElementById('notetext'); //抓取modal裡面的輸入框
    if (note == undefined) note = ""
    text.value = note//將輸入框值 設定為 note
}
function setnote() {
    let text = document.getElementById('notetext'); //取得modal 裡的輸入框
    var tab = document.getElementById("itemtable");  //取得table 
    var myrow = tab.rows[row].cells[col]  //取得在這個table裡的某行某列(右鍵取得的)
    var inputnote = myrow.querySelector('input[type=text],textarea')

    var corner1 = myrow.getElementsByClassName("corner") //欄位下的屬性class  corner
    if (corner1[0] != undefined) {//如果已經存在 先把他刪除

        myrow.removeChild(corner1[0]);

    }
    var str = document.createElement('div'); //創造一個div
    str.setAttribute('class', 'corner');    //設定他屬性
    if (text.value == "") {//註解空白的話隱藏起來 
        str.style.display = "none";
    } else {
        str.style.display = "block";
    }

    inputnote.setAttribute("title", text.value); //更新原本在data-note裡面的內容   
    myrow.appendChild(str); //把這個div 加到子節點
}
//  寫入資料庫
function Cheack_updata() {
    var text = document.getElementById('textid').innerText
    $.ajax({
        url: "api/checkid", //查看是否重複
        type: 'get',
        data: {
            id: text,

        },
        error: function (xhr) {
            console.log("error")
        },
        success: function (response) {
            console.log(response, '999', response.length)
            let url
            if (response.length == 0) {
                url = "api/newtable"
                input(url, response)
            } else {
                url = "api/updateList"
                input(url, response)
                console.log(response, 'asd')
            }
            uploadimg(); //上傳圖片 新增圖片檔案至資料夾
        }
    });
}
//上傳圖片 新增圖片檔案至資料夾
function uploadimg() {
    var inputs = document.querySelectorAll('input[type=file]');
    var fd = new FormData();
    inputs.forEach(function (input) {
        if (input.files[0] == undefined) {
            return;
        }
        if (input.dataset.img == undefined) {
            var newfile = new File([input.files[0]], input.dataset.imgindex + ".jpg", { type: "image/jpeg" })

        } else {
            var newfile = new File([input.files[0]], document.getElementById('idtext').value + "-" + input.dataset.img + ".jpg", { type: "image/jpeg" });
        }

        console.log(newfile)
        fd.append('file', newfile);

        //use file
    });
    if (fd.get("file") != null) {
        createfile();
        $.ajax({
            url: "img/upload",
            type: 'post',
            data: fd,
            processData: false,
            contentType: false,
            error: function (xhr) {
                console.log("error", xhr)
            },
            success: function (response) {
                console.log(response)
            }
        });
    }

    return
}
//抓body修改資料
function record_body(data) {
    let record = ""
    let body = data
    console.log(body.length, 'asdcc', body)
    for (let i = 0; i < body.length - 1; i++) { //body 1~6(array 0~5) colum
        let body_ = body[i].split(',') //資料以,分割(CSV) 此為資料庫的資料
        let temp = []
        let id = 'body' + (i + 1)
        let edit_data = document.getElementById(id)//抓tag id body1~6
        $(edit_data).find('input[type=text]').each(function (e) {//找td裡面的input和textarea
            temp[e] = EC(this.value)//更改的資料
        })
        //當body內容更新時
        for (let x = 0; x < body_.length; x++) {//row
            if (body_[x] != temp[x] && body_[x] != "") {
                record = record + body_name(i, x) + ': ' + body_[x] + " --> " + temp[x] + '\n'
            } else if (temp[x] == "" || temp[x] == undefined) {
                continue
            }

        }
    }
    return record;
}
function body_name(i, x) { //找出body修改的名稱
    let bodyname = ''
    let boolean_col3 = false
    let boolean_col4 = false
    if (i == 3 && x >= 3) boolean_col3 == true;
    if (i == 4 && x >= 3) boolean_col4 == true;
    if (i == 0 && x == 0) {
        bodyname = 'logo';
    } else if (i == 0 && x == 1) {
        bodyname = '型體編號';
    } else if (i == 0 && x == 2) {
        bodyname = '交貨日';
    } else if (i == 0 && x == 3) {
        bodyname = '後跟高度內量(mm)';
    } else if (i == 1 && x == 0) {
        bodyname = '客戶名稱';
    } else if (i == 1 && x == 1) {
        bodyname = '楦頭編號';
    } else if (i == 1 && x == 2) {
        bodyname = '總雙數';
    } else if (i == 1 && x == 3) {
        bodyname = '外腰高度內量(mm)';
    } else if (i == 2 && x == 0) {
        bodyname = '客戶型體';
    } else if (i == 2 && x == 1) {
        bodyname = '大底編號';
    } else if (i == 2 && x == 2) {
        bodyname = '季別';
    } else if (i == 2 && x == 3) {
        bodyname = '內腰高度內量(mm)';
    } else if (i == 3 && x == 0) {
        bodyname = '型體名稱';
    } else if (i == 3 && x == 1) {
        bodyname = 'GENDER';
    } else if (i == 3 && x == 2) {
        bodyname = 'SIZE國別';
    } else if (i == 3 && x >= 3) {
        bodyname = '鞋頭長度';
    } else if (i == 4 && x == 0) {
        bodyname = 'ART.#';
    } else if (i == 4 && x == 1) {
        bodyname = '大底廠商';
    } else if (i == 4 && x == 2) {
        bodyname = '鞋墊廠商';
    } else if (i == 4 && x >= 3) {
        bodyname = '樣單號';
    } else if (i == 5 && x == 0) {
        bodyname = '備註';
    } else if (i == 5 && x >= 1) {
        bodyname = '生產數量';
    }
    console.log(i, x, bodyname)
    return bodyname;
}
//抓已經刪除的item以及更新的item
function recordcall(i, name) {
    let record = ""
    let item1 = i //原本的資料(資料庫取得)
    // console.log(i,name,'120')
    // console.log("123123", i, name)
    for (i = 0; i < item1.length - 1; i++) {

        let item1_1 = item1[i].split(',') //資料以,分割(CSV)
        let temp = []
        var inputs = document.querySelector('[data-' + name + '="' + (i + 1) + '"]');//找在哪個tr
        //當編號刪除時
        if (inputs == null) {
            // console.log(i + 1)
            record = record + "已刪除編號" + item1_1[0] + " :" + item1[i] + '\n'
            continue
        }

        $(inputs).find('input[type=text],textarea').each(function (e) {//找td裡面的input和textarea
            temp[e] = EC(this.value)//更改的資料
        })
        //當編號更新時
        for (x = 0; x < item1_1.length; x++) {
            if (x == 0) {//編號數字變更
                if (item1_1[x] != temp[x] && item1_1[x] != "") {
                    record = record + "編號  " + item1_1[0] + "-->編號 " + temp[x] + '\n'
                }
            } else {//編號內容變更
                if (item1_1[x] != temp[x] && item1_1[x] != "") {
                    record = record + "編號" + temp[0] + ": " + item1_1[x] + "-->" + temp[x] + '\n'
                }
            }
        }
    }
    var head = ""
    if (name == "item1") head = "(一) 面部"
    if (name == "item2") head = "(二)內裡/補強"
    if (name == "item3") head = "(三)面部配件"
    if (name == "item4") head = "(四)底部"
    if (name == "item5") head = "(五)加工/印刷"
    if (record != "") {
        record = head + '\n' + record
    }
    // console.log(record)
    return record
}
var record_data = ""
function record() {
    var text = document.getElementById('textid').innerText
    console.log(window.location.host);
    window.open('record.html' + '?id=' + text)
}
// 上傳表單(寫入資料庫)
function input(url, response) {
    var day = document.getElementById('make_day').innerText
    var nday = day.replace('製單日: ', '')
    nday = nday + ','
    var head = "", item0 = "", item1 = "", item2 = "", item3 = "", item4 = "", item5 = "";
    var note1 = "", note2 = "", note3 = "", note4 = "", note5 = ""
    var record = ""
    var imgpath = ""
    // recordupload()
    //重新抓一下修改紀錄
    //"api/updateList" 更新/修改表單
    if (url != 'api/newtable') {

        let body_record = record_body(response[0].head.split('\n'))
        // console.log(body_record, '555')
        record = record + body_record
        //recordcall 為新增刪除item以及編號變更等資料
        record = record + recordcall(response[0].item1.split('\n'), "item1")
        record = record + recordcall(response[0].item2.split('\n'), "item2")
        record = record + recordcall(response[0].item3.split('\n'), "item3")
        record = record + recordcall(response[0].item4.split('\n'), "item4")
        record = record + recordcall(response[0].item5.split('\n'), "item5")
        record_data = response[0].record
        // console.log(record_data, 'ada',response)
    }
    // console.log(record,'ada')
    //如果沒有修改就等於空值
    if (record == "") {
        record_data = record_data;
    } else {
        var Today = new Date();
        var time1 = Today.getFullYear() + '/' + (Today.getMonth() + 1) + '/' + (Today.getDate())
        var time2 = Today.getHours() + "時" + Today.getMinutes() + "分"
        console.log(record_data, record_data.indexOf(time1), time1)
        // let users = document.getElementById('show_username').innerHTML//使用者編號
        let now_user = document.getElementById('show_username').innerHTML
        var nowname = ''
        for (let i = 42; i < now_user.length; i++) {
            nowname += document.getElementById('show_username').innerHTML[i]
        }
        if (record_data.indexOf(time1) != -1) { //如果已經有第一次日期 (如果有.indexOf(time1)就==-1)
            record_data = record_data.replaceAll("%end%", "")
            record_data = record_data + '\n' + time2 + '%day%\n' + '員工：' + nowname + ' 修改了紀錄!\n' + `
            `+ '------------------\n' + `
            `+ record + "%text%%end%"
        } else {//第一次儲存日期
            record_data = record_data.replaceAll("%end%", "%end2%")
            record_data = record_data + time1 + "%year%" + '\n' + time2 + '%day%\n' + '員工：' + nowname + ' 修改了紀錄!\n' + `
            `+ '------------------\n' + `
            ` + record + "%text%%end%"
        }
    }
    console.log(record, 'mmm', record_data)
    $("#table1").find('.searchlist').each(function () {
        nday = nday + this.value + ','
    })
    $("#table1").find('tr').each(function () {
        let temp = ""
        $(this).find('input[type=text],textarea').each(function () {
            temp = temp + this.value + ','
        })
        if (temp != "") {
            head = head + temp + '\n'
        }
    });

    $("#item0").find('tr').each(function () {  //第一個TABLE
        let temp1 = ""
        $(this).find('.item0').each(function () {
            temp1 = temp1 + this.innerHTML + ','
        })
        if (temp1 != "") {
            item0 = item0 + temp1 + '\n'
        }
    });


    $("#item1").find('tr').each(function () {
        let temp = "", notetemp = ""
        $(this).find('input[type=text],textarea').each(function (e) {
            console.log($(this).next('input').length,"111",$(this).next('div').length,$(this).next().next('input').length)
            if ($(this).next('input').length > 0) {
                $(this).next('input[type=file]').each(function () {
                    imgpath = imgpath + this.dataset.imgindex + ','
                })
            } else if ($(this).next('div').length > 0 && $(this).next().next('input').length > 0) {
                    $(this).next().next('input[type=file]').each(function () {
                        imgpath = imgpath + this.dataset.imgindex + ','
                    })
                    
            }else {
                imgpath = imgpath + ','
                console.log(imgpath, '222')
            }

            if (this.title == undefined || this.title == "") {
                notetemp = notetemp + "" + ','
            } else {
                notetemp = notetemp + EC(this.title) + ','
            }
            temp = temp + EC(this.value) + ','
        })
        imgpath = imgpath + '\n'
        console.log(imgpath, '333')
        if (temp != "") {
            item1 = item1 + temp + '\n'
            note1 = note1 + notetemp + '\n'
        }

    });
    imgpath = imgpath + '-----item-----'
    console.log(imgpath, '@@')
    $("#item2").find('tr').each(function () {
        let temp = "", notetemp = ""
        $(this).find('input[type=text],textarea').each(function () {
            if ($(this).next('input').length > 0) {
                $(this).next('input[type=file]').each(function () {
                    imgpath = imgpath + this.dataset.imgindex + ','
                })
            } else if ($(this).next('div').length > 0 && $(this).next().next('input').length > 0) {
                    $(this).next().next('input[type=file]').each(function () {
                        imgpath = imgpath + this.dataset.imgindex + ','
                    })
            }else {
                imgpath = imgpath + ','
            }
            if (this.title == undefined || this.title == "") {
                notetemp = notetemp + "" + ','
            } else {
                notetemp = notetemp + EC(this.title) + ','
            }
            temp = temp + EC(this.value) + ','
        })
        imgpath = imgpath + '\n'
        if (temp != "") {
            item2 = item2 + temp + '\n'
            note2 = note2 + notetemp + '\n'
        }
    });
    imgpath = imgpath + '-----item-----'
    $("#item3").find('tr').each(function () {
        let temp = "", notetemp = ""
        $(this).find('input[type=text],textarea').each(function () {
            if ($(this).next('input').length > 0) {
                $(this).next('input[type=file]').each(function () {
                    imgpath = imgpath + this.dataset.imgindex + ','
                })
            } else if ($(this).next('div').length > 0 && $(this).next().next('input').length > 0) {
                    $(this).next().next('input[type=file]').each(function () {
                        imgpath = imgpath + this.dataset.imgindex + ','
                    })
                    
            }else {
                imgpath = imgpath + ','
            }
            if (this.title == undefined || this.title == "") {
                notetemp = notetemp + "" + ','
            } else {
                notetemp = notetemp + EC(this.title) + ','
            }
            temp = temp + EC(this.value) + ','
        })
        imgpath = imgpath + '\n'
        if (temp != "") {
            note3 = note3 + notetemp + '\n'
            item3 = item3 + temp + '\n'
        }
    });
    imgpath = imgpath + '-----item-----'
    $("#item4").find('tr').each(function () {
        let temp = "", notetemp = ""
        $(this).find('input[type=text],textarea').each(function () {
            if ($(this).next('input').length > 0) {
                $(this).next('input[type=file]').each(function () {
                    imgpath = imgpath + this.dataset.imgindex + ','
                })
            } else if ($(this).next('div').length > 0 && $(this).next().next('input').length > 0) {
                    $(this).next().next('input[type=file]').each(function () {
                        imgpath = imgpath + this.dataset.imgindex + ','
                    })
                    
            } else {
                imgpath = imgpath + ','
            }
            if (this.title == undefined || this.title == "") {
                notetemp = notetemp + "" + ','
            } else {
                notetemp = notetemp + EC(this.title) + ','
            }
            temp = temp + EC(this.value) + ','
        })
        imgpath = imgpath + '\n'
        if (temp != "") {
            item4 = item4 + temp + '\n'
            note4 = note4 + notetemp + '\n'
        }
    });
    imgpath = imgpath + '-----item-----'
    $("#item5").find('tr').each(function () {
        let temp = "", notetemp = ""
        $(this).find('input[type=text],textarea').each(function () {
            if ($(this).next('input').length > 0) {
                $(this).next('input[type=file]').each(function () {
                    imgpath = imgpath + this.dataset.imgindex + ','
                })
            } else if ($(this).next('div').length > 0 && $(this).next().next('input').length > 0) {
                    $(this).next().next('input[type=file]').each(function () {
                        imgpath = imgpath + this.dataset.imgindex + ','
                    })
                    
            }else {
                imgpath = imgpath + ','
            }
            if (this.title == undefined || this.title == "") {
                notetemp = notetemp + "" + ','
            } else {
                notetemp = notetemp + EC(this.title) + ','
            }
            temp = temp + EC(this.value) + ','
        })
        imgpath = imgpath + '\n'
        if (temp != "") {
            item5 = item5 + temp + '\n'
            note5 = note5 + notetemp + '\n'
        }
    });
    console.log(imgpath.split('-----item-----'), imgpath)
    var text = document.getElementById('textid').innerText
    var path = ""

    for (var i = 0; i < imglist.length; i++) {
        path = path + imglist[i].value + '\n'
    }
    let nnday = nday.split(',')
    $.ajax({
        url: url,
        type: 'post',
        data: {
            id: text,
            day: nnday[0],
            Logo: nnday[1],
            bodynum: nnday[2],
            endday: nnday[3],
            username: nnday[4],
            head: head, //流水號
            item0: item0,
            item1: item1,

            item2: item2,

            item3: item3,

            item4: item4,

            item5: item5,

            note1: note1,

            note2: note2,

            note3: note3,

            note4: note4,

            note5: note5,
            record: record_data,
            path: path,
            imgpath: imgpath,
        },
        error: function (xhr) {
            console.log("error")
        },
        success: function (response) {
            alert("上傳成功!")
            // updata()
            window.location.href = 'add.html' + '?id=' + text;
        }
    });
}
function check_record() {
    var text = document.getElementById('textid').innerText
    $.ajax({
        url: "api/checkid",
        type: 'get',
        data: {
            id: text,

        },
        error: function (xhr) {
            console.log("error")
        },
        success: function (response) {
            //如果有修改紀錄就取出來
            record_data = response[0].record
        }
    });

}
// 檢測是否有相同流水號
var response_2
function number_btn() {
    var text = document.getElementById('idtext').value
    $.ajax({
        url: "api/checkid",
        type: 'get',
        data: {
            id: text,

        },
        error: function (xhr) {
            console.log("error")
        },
        success: function (response) {
            response_2 = response

            if (response.length == 0) {
                document.getElementById('textid').innerText = text
            } else {
                $('#check_number').modal('show')
            }

        }
    });

}
function mymodal_open() {
    $('#myModal').modal('show')
}
// #############載入表單############
function check_input() {
    clear()
    record_data = response_2[0].record

    document.getElementById('textid').innerText = response_2[0].ID
    document.getElementById('idtext').value = response_2[0].ID
    let day = response_2[0].Day
    document.getElementById('make_day').innerText = "製單日:  " + day
    // 模擬按鈕觸發
    let totoal = response_2[0].head.split('\n')
    let clicknum = totoal[5].split(',').length - 1
    console.log(totoal)
    while (clicknum > 1) {
        addimg()
        clicknum--
    }

    // 
    let itemnum
    let head = response_2[0].head.split('\n')
    let item0 = response_2[0].item0.split('\n')
    let item1 = response_2[0].item1.split('\n')
    let item2 = response_2[0].item2.split('\n')
    let item3 = response_2[0].item3.split('\n')
    let item4 = response_2[0].item4.split('\n')
    let item5 = response_2[0].item5.split('\n')
    let note1 = response_2[0].note1.split('\n')
    let note2 = response_2[0].note2.split('\n')
    let note3 = response_2[0].note3.split('\n')
    let note4 = response_2[0].note4.split('\n')
    let note5 = response_2[0].note5.split('\n')
    let imgpath = response_2[0].imgpath.split('-----item-----')
    itemnum = item1.length
    while (itemnum > 1) {

        addbtn('item1')
        itemnum--
    }
    itemnum = item2.length
    while (itemnum > 1) {
        addbtn('item2')
        itemnum--
    }
    itemnum = item3.length
    while (itemnum > 1) {
        addbtn('item3')
        itemnum--
    }
    itemnum = item4.length
    while (itemnum > 1) {
        addbtn('item4')
        itemnum--
    }
    itemnum = item5.length
    while (itemnum > 1) {
        addbtn('item5')
        itemnum--
    }

    $("#table1").find('tr').each(function () {
        let head_1 = head[0].split(',')
        $(this).find('input[type=text],textarea').each(function () {
            this.value = head_1[0]
            head_1.shift()
        })
        head.shift()
    });
    $("#item0").find('tr').each(function () {  //第一個TABLE
        let item0_1 = item0[0].split(',')
        $(this).find('.item0').each(function () {
            this.innerHTML = item0_1[0]
            item0_1.shift()
        })
        item0.shift()
    });

    var imgpath1 = imgpath[0].split('\n')
    console.log(imgpath[0], "######")
    $("#item1").find('tr').each(function (e) {
        let imgpath1_1 = imgpath1[0].split(',')
        let item1_1 = item1[0].split(',')
        let note1_1 = note1[0].split(',')
        console.log(imgpath1_1)
        $(this).find('input[type=text],textarea').each(function () {
            if (imgpath1_1[0] != "") {

                let src = "img/imgupload/" + document.getElementById('idtext').value + '/' + imgpath1_1[0] + '.jpg'
                $(this).parent().append(`<input type="file" data-imgindex=${imgpath1_1[0]} onchange="select_img(event)" accept="image/png, image/jpeg"  style="display: none;" >`)
                $(this).parent().append(`<div data-imgindex="${imgpath1_1[0]}" onclick="openimg1(this)" class="img_corner" style="display:block;"></div>`);
                $("#imglist").append(`<img onclick="openimg1(this)" data-imgindex="${imgpath1_1[0]}" style="height: auto;max-width:15%;max-height:15%;display: none; position:absolute;">  `)
                var thisimg = document.querySelector('img[data-imgindex=' + imgpath1_1[0] + ']');
                thisimg.src = src
            }
            if (note1_1[0] != "") {
                var str = document.createElement('div'); //創造一個div
                str.setAttribute('class', 'corner');    //設定他屬性      
                str.style.display = "block";
                this.parentNode.append(str)
                this.title = NEC(note1_1[0])
            }
            this.value = NEC(item1_1[0])
            imgpath1_1.shift()
            item1_1.shift()
            note1_1.shift()
        })
        imgpath1.shift()
        note1.shift()
        item1.shift()
    });
    var imgpath2 = imgpath[1].split('\n')

    $("#item2").find('tr').each(function () {

        let imgpath2_1 = imgpath2[0].split(',')
        let item2_1 = item2[0].split(',')
        let note2_1 = note2[0].split(',')
        console.log(imgpath2_1)
        $(this).find('input[type=text],textarea').each(function () {
            if (imgpath2_1[0] != "" && imgpath2_1[0] != undefined) {
                console.log(imgpath2_1[0])
                let src = "img/imgupload/" + document.getElementById('idtext').value + '/' + imgpath2_1[0] + '.jpg'
                $(this).parent().append(`<input type="file" data-imgindex=${imgpath2_1[0]} onchange="select_img(event)" accept="image/png, image/jpeg"  style="display: none;" >`)
                $(this).parent().append(`<div data-imgindex="${imgpath2_1[0]}" onclick="openimg1(this)" class="img_corner" style="display:block;"></div>`);
                $("#imglist").append(`<img onclick="openimg1(this)" data-imgindex="${imgpath2_1[0]}" style="height: auto;max-width:15%;max-height:15%;display: none; position:absolute;">  `)
                var thisimg = document.querySelector('img[data-imgindex=' + imgpath2_1[0] + ']');
                thisimg.src = src
            }
            if (note2_1[0] != "") {
                var str = document.createElement('div'); //創造一個div
                str.setAttribute('class', 'corner');    //設定他屬性      
                str.style.display = "block";
                this.parentNode.append(str)
                this.title = NEC(note2_1[0])
            }
            this.value = NEC(item2_1[0])
            imgpath2_1.shift()
            item2_1.shift()
            note2_1.shift()
        })
        imgpath2.shift()
        note2.shift()
        item2.shift()
    });
    var imgpath3 = imgpath[2].split('\n')
    $("#item3").find('tr').each(function () {
        let imgpath3_1 = imgpath3[0].split(',')
        let item3_1 = item3[0].split(',')
        let note3_1 = note3[0].split(',')
        $(this).find('input[type=text],textarea').each(function () {
            if (imgpath3_1[0] != "") {

                let src = "img/imgupload/" + document.getElementById('idtext').value + '/' + imgpath3_1[0] + '.jpg'
                $(this).parent().append(`<input type="file" data-imgindex=${imgpath3_1[0]} onchange="select_img(event)" accept="image/png, image/jpeg"  style="display: none;" >`)
                $(this).parent().append(`<div data-imgindex="${imgpath3_1[0]}" onclick="openimg1(this)" class="img_corner" style="display:block;"></div>`);
                $("#imglist").append(`<img onclick="openimg1(this)" data-imgindex="${imgpath3_1[0]}" style="height: auto;max-width:15%;max-height:15%;display: none; position:absolute;">  `)
                var thisimg = document.querySelector('img[data-imgindex=' + imgpath3_1[0] + ']');
                thisimg.src = src
            }
            if (note3_1[0] != "") {
                var str = document.createElement('div'); //創造一個div
                str.setAttribute('class', 'corner');    //設定他屬性      
                str.style.display = "block";
                this.parentNode.append(str)
                this.title = NEC(note3_1[0])
            }
            this.value = NEC(item3_1[0])
            imgpath3_1.shift()
            item3_1.shift()
            note3_1.shift()
        })
        imgpath3.shift()
        note3.shift()
        item3.shift()
    });
    var imgpath4 = imgpath[3].split('\n')
    $("#item4").find('tr').each(function () {
        let imgpath4_1 = imgpath4[0].split(',')
        let item4_1 = item4[0].split(',')
        let note4_1 = note4[0].split(',')
        $(this).find('input[type=text],textarea').each(function () {
            if (imgpath4_1[0] != "") {

                let src = "img/imgupload/" + document.getElementById('idtext').value + '/' + imgpath4_1[0] + '.jpg'
                $(this).parent().append(`<input type="file" data-imgindex=${imgpath4_1[0]} onchange="select_img(event)" accept="image/png, image/jpeg"  style="display: none;" >`)
                $(this).parent().append(`<div data-imgindex="${imgpath4_1[0]}" onclick="openimg1(this)" class="img_corner" style="display:block;"></div>`);
                $("#imglist").append(`<img onclick="openimg1(this)" data-imgindex="${imgpath4_1[0]}" style="height: auto;max-width:15%;max-height:15%;display: none; position:absolute;">  `)
                var thisimg = document.querySelector('img[data-imgindex=' + imgpath4_1[0] + ']');
                thisimg.src = src
            }
            if (note4_1[0] != "") {
                var str = document.createElement('div'); //創造一個div
                str.setAttribute('class', 'corner');    //設定他屬性      
                str.style.display = "block";
                this.parentNode.append(str)
                this.title = NEC(note4_1[0])
            }
            this.value = NEC(item4_1[0])
            imgpath4_1.shift()
            item4_1.shift()
            note4_1.shift()
        })
        imgpath4.shift()
        item4.shift()
        note4.shift()
    });
    var imgpath5 = imgpath[4].split('\n')
    $("#item5").find('tr').each(function () {
        let imgpath5_1 = imgpath5[0].split(',')
        let item5_1 = item5[0].split(',')
        let note5_1 = note5[0].split(',')
        $(this).find('input[type=text],textarea').each(function () {
            if (imgpath5_1[0] != "") {

                let src = "img/imgupload/" + document.getElementById('idtext').value + '/' + imgpath5_1[0] + '.jpg'
                $(this).parent().append(`<input type="file" data-imgindex=${imgpath5_1[0]} onchange="select_img(event)" accept="image/png, image/jpeg"  style="display: none;" >`)
                $(this).parent().append(`<div data-imgindex="${imgpath5_1[0]}" onclick="openimg1(this)" class="img_corner" style="display:block;"></div>`);
                $("#imglist").append(`<img onclick="openimg1(this)" data-imgindex="${imgpath5_1[0]}" style="height: auto;max-width:15%;max-height:15%;display: none; position:absolute;">  `)
                var thisimg = document.querySelector('img[data-imgindex=' + imgpath5_1[0] + ']');
                thisimg.src = src
            }
            if (note5_1[0] != "") {
                var str = document.createElement('div'); //創造一個div
                str.setAttribute('class', 'corner');    //設定他屬性      
                str.style.display = "block";
                this.parentNode.append(str)
                this.title = NEC(note5_1[0])
            }
            this.value = NEC(item5_1[0])
            imgpath5_1.shift()
            item5_1.shift()
            note5_1.shift()
        })
        imgpath5_1.shift()
        item5.shift()
        note5.shift()
    });
    let pathlist = response_2['0'].path.split('\n');

    for (var i = 0; i < pathlist.length - 1; i++) {

        imglist[i] = { key: 'img' + (i + 1), value: pathlist[i] };
    }
    $("#body2").find('img').each(function (i, e) {
        if (pathlist[i] != "") {
            e.src = "img/imgupload/" + document.getElementById('idtext').value + '/' + pathlist[i]
        }

    });

    move()

}
// 
// #############清空表單############
function clear() {
    imglist = []
    imgindex = 0

    while (imgarray.length != 0) {
        document.querySelectorAll("[data-newrow=" + imgarray[0] + "]").forEach(e => e.remove());
        imgarray.shift()
    }
    document.getElementById('item5').innerHTML = ""
    document.getElementById('item4').innerHTML = ""
    document.getElementById('item3').innerHTML = ""
    document.getElementById('item2').innerHTML = ""
    document.getElementById('item1').innerHTML = ""
    document.getElementById('imglist').innerHTML = ""
    numindex1 = 0, numindex2 = 0, numindex3 = 0, numindex4 = 0, numindex5 = 0;


}
function EC(text) {//替換
    let newtext = text.replaceAll(",", "!comma")
    newtext = newtext.replaceAll('\n', "!LF")
    newtext = newtext.replaceAll("\"", "!quot")
    return newtext
}
function NEC(text) {//解替換
    let newtext = text.replaceAll("!comma", ",")
    newtext = newtext.replaceAll('!LF', "\n")
    newtext = newtext.replaceAll("!quot", "\"")
    return newtext
}
function excelbtn() {
    document.getElementById('excel').click()

}
function excelchange() {

    var files = document.getElementById('excel').files[0];

    // var files = e.target.files;  
    var f = files;
    if (!/\.xlsx$/g.test(f.name)) {
        alert('僅支持讀取xlsx格式！');
        return;
    }
    readWorkbookFromLocalFile(f, function (workbook) {
        console.log(f, workbook)

        var sheetNames = workbook.SheetNames; // 工作表名称集合
        var worksheet = workbook.Sheets[sheetNames[0]]; // 这里我们只读取第一张sheet  
        try {
            console.log(worksheet['A2']['v'], worksheet['A3']['v'], worksheet['A4']['v'], worksheet['A5']['v'])
            if (worksheet['A2']['v'] != 'Logo' || worksheet['A3']['v'] != '客戶名稱' || worksheet['A4']['v'] != '客戶型體' || worksheet['A5']['v'] != '型體名稱') {
                console.log('error')
                console.log('a')
                alert('excel格式錯誤')
                return
            }
        }
        catch (e) {
            console.log('b')
            alert('excel格式錯誤')
            return
        }

        excel_input(readWorkbook(workbook))
    });


}


// 右鍵選單照片
function imgadd() {

    var tab = document.getElementById("itemtable");  //取得table 
    var myrow = tab.rows[row].cells[col]  //取得在這個table裡的某行某列(右鍵取得的)
    var checkfile = myrow.querySelector('input[type="file"]')
    var rowcol = "img" + row + col
    console.log(rowcol)


    if (checkfile == null) {
        $(myrow).append(`<input type="file" data-imgindex=${rowcol} onchange="select_img(event)" accept="image/png, image/jpeg"  style="display: none;" >
                        
                        
        `);
        $("#imglist").append(`<img onclick="openimg1(this)" data-imgindex="${rowcol}" style="height: auto;max-width:15%;max-height:15%;display: none; position:absolute;"  >`)
        document.querySelector("input[data-imgindex=" + rowcol + "]").click()

    } else {
        document.querySelector("input[data-imgindex=" + rowcol + "]").click()
    }


}
function select_img(e) {
    var tab = document.getElementById("itemtable");  //取得table 
    var myrow = tab.rows[row].cells[col]  //取得在這個table裡的某行某列(右鍵取得的)
    var rowcol = e.target.dataset.imgindex

    var check_corner = myrow.querySelector("div[data-imgindex=" + rowcol + "]")
    if (check_corner == null) {
        $(myrow).append(`<div data-imgindex="${rowcol}" onclick="openimg1(this)" class="img_corner" style="display:block;"></div>`);
    }



    var aa = document.querySelectorAll("img[data-imgindex=" + rowcol + "]")

    var newfile = new File([e.target.files[0]], rowcol + ".jpg", { type: "image/jpeg" });
    // e.target.files[0]=newfile

    aa[0].src = URL.createObjectURL(newfile);
    aa[0].onload = function () {
        window.URL.revokeObjectURL(this.src);

    }
    $(".img_corner").mouseenter(function (e) {
        var rowcol = e.target.dataset.imgindex
        var aa = document.querySelector("img[data-imgindex=" + rowcol + "]")

        aa.style.left = e.clientX + 'px';
        aa.style.top = e.clientY + 'px';

        aa.style.display = "block";
    })
    $(".img_corner").mouseleave(function (e) {
        var rowcol = e.target.dataset.imgindex
        var aa = document.querySelector("img[data-imgindex=" + rowcol + "]")
        aa.style.left = e.clientX + 'px';
        aa.style.top = e.clientY + 'px';
        aa.style.display = "none";

    })
}
function move() {
    $(".img_corner").mouseenter(function (e) {
        var rowcol = e.target.dataset.imgindex
        var aa = document.querySelector("img[data-imgindex=" + rowcol + "]")

        aa.style.left = e.clientX + 'px';
        aa.style.top = e.clientY + 'px';

        aa.style.display = "block";
    })
    $(".img_corner").mouseleave(function (e) {
        var rowcol = e.target.dataset.imgindex
        var aa = document.querySelector("img[data-imgindex=" + rowcol + "]")
        aa.style.left = e.clientX + 'px';
        aa.style.top = e.clientY + 'px';
        aa.style.display = "none";

    })
}
function imgremove() {
    var tab = document.getElementById("itemtable");  //取得table 


    var rowcol = "img" + row + col
    $("[data-imgindex=" + rowcol + "]").remove()
}
function createfile() {
    $.ajax({
        url: "img/createfile",
        type: 'post',
        data: {
            id: document.getElementById('idtext').value,
        },
        error: function (xhr) {
            console.log("error")
        },
        success: function (response) {
            console.log("成功")
        }
    });
}
function test123() {
    $("#item1").find('tr').each(function () {
        let temp = "", notetemp = "", imgpath = ""
        $(this).find('input[type=text],textarea').each(function () {
            if ($(this).next().length > 0) {
                $(this).next('input[type=file]').each(function () {
                    imgpath = imgpath + this.dataset.imgindex + ','
                })
            } else {
                imgpath = imgpath + ','
            }

            if (this.title == undefined || this.title == "") {
                notetemp = notetemp + "" + ','
            } else {
                notetemp = notetemp + EC(this.title) + ','
            }
            temp = temp + EC(this.value) + ','
        })
        console.log(imgpath)

    });
}