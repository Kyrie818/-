
function btnclick(){
    let namecheck=document.getElementById("name")
    if (namecheck.innerText ==""){
        alert("流水號空白")
    }else{
        document.getElementById('myinput').click()
    }
   
   
}
// 读取本地excel文件
function readWorkbookFromLocalFile(file, callback) {
		
    var reader = new FileReader();
    const rABS = !!reader.readAsBinaryString;
    reader.onload = function(e) {
        var data = e.target.result;
        var workbook = XLSX.read(data, {type: 'binary'});
        if(callback) callback(workbook);
    };
    reader.readAsBinaryString(file);

} 
// 读取 excel文件
function new_c_to_csv(worksheet) {
     
    var csv_2=""
    let range = XLSX.utils.decode_range(worksheet['!ref']);	//取得全部範圍 

    for(let i=0;i<=range['e'].r;i++){
        for(let j=0;j<=range['e'].c;j++){
            key=XLSX.utils.encode_cell({ c: j, r: i }) // 轉換單元格地址 
            if(worksheet[key] != undefined){
                if(worksheet[key].c != undefined){						 
                    let new_c = worksheet[key].c[0].t.replaceAll(",","!1!") 
                        new_c = new_c.replaceAll("\n","!2!")
                        new_c = new_c.replaceAll("\"","&quot;")
                    csv_2=csv_2+new_c
                } 
            }
            csv_2=csv_2+','
        }
        csv_2=csv_2+"\n"
    }
     return csv_2
}
function new_w_to_csv(worksheet) {
    
        let range = XLSX.utils.decode_range(worksheet['!ref']); 
        console.log(worksheet[XLSX.utils.encode_cell({ c: 0, r: 0 })])			
        var csv_1=""
        for(let i=0;i<=range['e'].r;i++){
            for(let j=0;j<=range['e'].c;j++){
                key=XLSX.utils.encode_cell({ c: j, r: i }) // 把數字轉 欄位名稱
                if(worksheet[key] != undefined){
                    
                    if(worksheet[key].w != undefined){
                        let new_w = worksheet[key].w.replaceAll(",","!1!")// 暫時用!1!當作逗號 
                            new_w= new_w.replaceAll("\n","!2!")
                            new_w= new_w.replaceAll("\"","&quot;")
                        csv_1=csv_1+new_w
                    } 
                }				
                csv_1=csv_1+','
            }
            csv_1=csv_1+"\n"
        } 
        
        return csv_1
}
function database_add(csv,worksheet){
    let id="",logo="",number="",user="",makedata="",enddata=""
    id=document.getElementById('name').innerText
    if (worksheet['C2']!=undefined){
        logo=worksheet['C2'].w
    }
    if (worksheet['E2']!=undefined){
        number=worksheet['E2'].w
    }
    if (worksheet['C3']!=undefined){
        user=worksheet['C3'].w
    }
    if (worksheet['H1']!=undefined){
        makedata=worksheet['H1'].w
    }
    if (worksheet['G2']!=undefined){
        enddata=worksheet['G2'].w
    };
    $.ajax({
        url: "api/addList",
        type: 'post',
        data: {
            id: id, //流水號
            logo: logo,//LOGO
            number: number,//形體名稱
            user: user,//客戶名稱
            makedata: makedata,//製表日
            enddata: enddata,//交樣日
            data: csv, //整個excel 的csv檔
        },
        error: function (xhr) {
            console.log("error")
        },
        // success: function(response) {
        // 	console.log('123')
        // }
    });
}
function modolclick(){
    $('#myModal').modal('show')
}
function modolbutton(){
    //取得model裡面的輸入框 文字
    let text = document.getElementById('modoltext');
    //取得目前流水號的數值
    let name = document.getElementById('name');
    //將name 設為 輸入框裡的文字
    name.innerText= text.value;
    //將輸入框設為空白 (下次再顯示 就會變成空的)
    text.value="";
    //隱藏id為#myModal的modal
    // $('#myModal').modal('hide');
}
var newworkbook
function readWorkbook(workbook) { 
    console.log(workbook)
    newworkbook = workbook;
    var sheetNames = workbook.SheetNames; // 工作表名称集合
    var worksheet = workbook.Sheets[sheetNames[0]]; // 这里我们只读取第一张sheet  
    var csv= new_w_to_csv(worksheet) // 抓取EXCEL 欄位內容 且轉 CSV格式
    database_add(csv,worksheet)
    var csv_notes = new_c_to_csv(worksheet)// 抓取EXCEL 欄位註解內容 且轉 CSV格式
    console.log(csv.split('\n'))
    console.log(csv_notes.split('\n'))
    document.getElementById('result').innerHTML = csv2table(csv,csv_notes);
}
function replacetext(text){
    let new_text= text.toString().replaceAll("!1!",",")
        new_text=new_text.replaceAll("!2!","<br>")
        
    
    return(new_text)
}
function replacetext1(text){
    let new_text= text.toString().replaceAll("!1!",",")
        new_text=new_text.replaceAll("!2!","\n")
        
    
    return(new_text)
}

// 将csv转换成表格
function csv2table(csv,csv_notes)
{	
    var html = '<table id="exceltable"class="table table-striped " >';		
    var rows = csv.split('\n');		
  
    var rows_note = csv_notes.split('\n');
    rows.pop(); // 最后一行没用的
    for (let i=0 ;i<rows.length;i++){
        var columns = rows[i].split(',');
         
        var columns_note =rows_note[i].split(',')
        columns_note.unshift("") 		
        columns.unshift(i+1)
        if(i == 0) { // 添加列索引
            html += '<tr>';
            for(let x=0; x<columns.length-1; x++) {
                html += '<th>' + (x==0?'':String.fromCharCode(65+x-1)) + '</th>';
            }
            html += '</tr>';
        }
        html += '<tr>';
        for(let j=0;j<columns.length;j++){
            // let text= columns[j].toString().replaceAll("!1!",",")
            // 	text=text.replaceAll("!2!","<br>")
            // 	text=text.replaceAll("!3!","\"")
            let text= replacetext(columns[j])
            let text_note=replacetext1(columns_note[j])

            if(columns_note[j]!=""){
                html += '<td class="target" data-note='+"\""+text_note+"\""+'>'+text+'<div class="corner" style="display:block;"></div></td>'	 
            }else{
                html += '<td class="target" data-note="">'+text+'</td>'
            }			
        }
        html += '</tr>';
    }
    html += '</table>';
    return html;
}

function table2csv(table) {
    var csv = [];
    $(table).find('tr').each(function() {
        var temp = [];	
        $(this).find('td').each(function() {
            temp.push($(this).html());
        })
        temp.shift(); // 移除第一个
        csv.push(temp.join(','));
    });
    csv.shift();
    return csv.join('\n');
}

// csv转sheet对象
function csv2sheet(csv) {
    var sheet = {}; // 将要生成的sheet
    csv = csv.split('\n');
    csv.forEach(function(row, i) {
        row = row.split(',');
        if(i == 0) sheet['!ref'] = 'A1:'+String.fromCharCode(65+row.length-1)+(csv.length-1);
        row.forEach(function(col, j) {
            sheet[String.fromCharCode(65+j)+(i+1)] = {v: col};
        });
    });

    return sheet;

}

// 将一个sheet转成最终的excel文件的blob对象，然后利用URL.createObjectURL下载
function sheet2blob(sheet, sheetName) {
    sheetName = sheetName || 'sheet1';
    var workbook = {
        SheetNames: [sheetName],
        Sheets: {}
    };
    workbook.Sheets[sheetName] = sheet;
    // 生成excel的配置项
    var wopts = {
        bookType: 'xlsx', // 要生成的文件类型
        bookSST: false, // 是否生成Shared String Table，官方解释是，如果开启生成速度会下降，但在低版本IOS设备上有更好的兼容性
        type: 'binary'
    };
    var wbout = XLSX.write(workbook, wopts);
    var blob = new Blob([s2ab(wbout)], {type:"application/octet-stream"});
    // 字符串转ArrayBuffer
    function s2ab(s) {
        var buf = new ArrayBuffer(s.length);
        var view = new Uint8Array(buf);
        for (var i=0; i!=s.length; ++i) view[i] = s.charCodeAt(i) & 0xFF;
        return buf;
    }
    return blob;
}

/**
 * 通用的打开下载对话框方法，没有测试过具体兼容性
 * @param url 下载地址，也可以是一个blob对象，必选
 * @param saveName 保存文件名，可选
 */
function openDownloadDialog(url, saveName)
{
    if(typeof url == 'object' && url instanceof Blob)
    {
        url = URL.createObjectURL(url); // 创建blob地址
    }
    var aLink = document.createElement('a');
    aLink.href = url;
    aLink.download = saveName || ''; // HTML5新增的属性，指定保存文件名，可以不要后缀，注意，file:///模式下不会生效
    var event;
    if(window.MouseEvent) event = new MouseEvent('click');
    else
    {
        event = document.createEvent('MouseEvents');
        event.initMouseEvent('click', true, false, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null);
    }
    aLink.dispatchEvent(event);
}

// $(function() {
//     document.getElementById('myinput').addEventListener('change', function(e) {
//         var files = e.target.files;
         
//         if(files.length == 0) return;
//         var f = files[0];
//         if(!/\.xlsx$/g.test(f.name)) {
//             alert('僅支持讀取xlsx格式！');
//             return;
//         }
         
//         readWorkbookFromLocalFile(f, function(workbook) { 
            
//             readWorkbook(workbook);
//         });
//     }); 
// });
function myinputchange(){
    var files = document.getElementById('myinput').files[0]; 
        console.log(files)
        // var files = e.target.files;  
        var f = files;
        if(!/\.xlsx$/g.test(f.name)) {
            alert('僅支持讀取xlsx格式！');
            return;
        }     
        readWorkbookFromLocalFile(f, function(workbook) {     
            readWorkbook(workbook);
        });
    var file = document.getElementById('myinput'); 
    if (file.outerHTML) {
        file.outerHTML = file.outerHTML
    }
}


function exportExcel() {
    var csv = table2csv($('#result table')[0]);
    var sheet = csv2sheet(csv);
    var blob = sheet2blob(sheet);
    openDownloadDialog(blob, '导出.xlsx');
}
function errorcheck(){
    var text=""
    try{
        text=arguments[0].w
    }catch(error){
        text=""
    }
    return text
}
function excelhead(worksheet){
    let range = XLSX.utils.decode_range(worksheet['!ref']); 
    var head =""
    console.log(range)
    //對應資料庫HEAD
    head=errorcheck(worksheet['C2'])+','+errorcheck(worksheet['E2'])+','+errorcheck(worksheet['G2'])+',,'+'\n'
    head=head+errorcheck(worksheet['C3'])+','+errorcheck(worksheet['E3'])+','+errorcheck(worksheet['G3'])+',,'+'\n'
    head=head+errorcheck(worksheet['C4'])+','+errorcheck(worksheet['E4'])+','+errorcheck(worksheet['G4'])+',,'+'\n'
    head=head+errorcheck(worksheet['C5'])+','+errorcheck(worksheet['E5'])+','+errorcheck(worksheet['G5'])+","
    var num=0
    for(let i=8;i<=range['e'].r;i++){
        
        let key = XLSX.utils.encode_cell({ c: i, r: 4 })
        if(worksheet[key]!=undefined){
            if(worksheet[key].w.indexOf("月")!=-1){
                break;
            }else{
                if(worksheet[key].w.indexOf("月")=="" || worksheet[key].w.indexOf("月")==undefined){
                    break;
                }else{
                    num=num+1
                    head=head+worksheet[key].w
                }
            }
        }

        head=head+','
        
    }
    head=head+'\n'
    head=head+errorcheck(worksheet['C6'])+','+errorcheck(worksheet['E6'])+','+errorcheck(worksheet['G6'])+","
    for(let i=8;i<8+num;i++){
        
        let key = XLSX.utils.encode_cell({ c: i, r: 5 })
        if(worksheet[key]!=undefined){
            head=head+worksheet[key].w
        }else{
            head=head+""
        }

        head=head+','
    }
    head=head+'\n'
    head=head+errorcheck(worksheet['C7'])+','
    for(let i=8;i<8+num;i++){
        
        let key = XLSX.utils.encode_cell({ c: i, r: 6 })
        if(worksheet[key]!=undefined){
            head=head+worksheet[key].w
        }else{
            head=head+""
        }

        head=head+','
    }
    return head
}
function test(){
    var workbook=newworkbook;
    console.log(workbook)
    var sheetNames = workbook.SheetNames; // 工作表名称集合
    var worksheet = workbook.Sheets[sheetNames[0]]; // 这里我们只读取第一张sheet  
    head = excelhead(worksheet)
    console.log(head)
}