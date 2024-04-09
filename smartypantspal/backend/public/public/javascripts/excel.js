
 var num=0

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
var a=[]
function readWorkbook(workbook) { 
    console.log(workbook)
    
    var sheetNames = workbook.SheetNames; // 工作表名称集合
    var worksheet = workbook.Sheets[sheetNames[0]]; // 这里我们只读取第一张sheet  
    
    a[0] = excelhead(worksheet)
    a[1] = excelitem0(worksheet)
    excelitem1_5(worksheet)
    console.log(a[2])
    console.log(a[3])
    console.log(a[4])
    console.log(a[5])
    console.log(a[6])
    return a
}
function excelitem1_5(worksheet){
    let range = XLSX.utils.decode_range(worksheet['!ref']); 
    var b=2
    a[3]="",a[4]="",a[5]="",a[6]="",a[2]="";
    for(let i=9;i<=range['e'].r;i++){
        var text=""
        for(let j=0;j<8+num;j++){
            let key = XLSX.utils.encode_cell({ c: j, r: i })
            text=text+EC(errorcheck(worksheet[key]))+','
            text=text.replaceAll(undefined,"")
        }
        if(text.indexOf(",(二)內裡/補強,,")!=-1){
            b=3
            continue
        }if (text.indexOf(",(三)面部配件,,")!=-1) {
            b=4
            continue
        }if (text.indexOf(",(四)底部,,")!=-1) {
           b=5
           continue
        }if(text.indexOf(",(五)加工/印刷,,")!=-1){
            b=6
            continue
        }if(text.indexOf("留存(開發) :,,,,,,開")!=-1){
            break
        }
        if(text !=",,,,,,,"){
            a[b]=a[b]+text+'\n'
        }
        
    }
 
}
function excelitem0(worksheet){
     
    var item0=""
    for(let i=8;i<8+num;i++){
        if(num==0){
            break;
        }
        let key = XLSX.utils.encode_cell({ c: i, r: 7 })
        if(worksheet[key]!=undefined){
            item0=item0+errorcheck(worksheet[key])
        }else{
            item0=item0+""
        }

        item0=item0+','
    }
    return item0
}

function excelhead(worksheet){
    let range = XLSX.utils.decode_range(worksheet['!ref']); 
    var head =""
    console.log(range,worksheet)
    //對應資料庫HEAD
    head=errorcheck(worksheet['C2'])+','+errorcheck(worksheet['E2'])+','+errorcheck(worksheet['G2'])+',,'+'\n'
    head=head+errorcheck(worksheet['C3'])+','+errorcheck(worksheet['E3'])+','+errorcheck(worksheet['G3'])+',,'+'\n'
    head=head+errorcheck(worksheet['C4'])+','+errorcheck(worksheet['E4'])+','+errorcheck(worksheet['G4'])+',,'+'\n'
    head=head+errorcheck(worksheet['C5'])+','+errorcheck(worksheet['E5'])+','+errorcheck(worksheet['G5'])+","
     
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
                    head=head+errorcheck(worksheet[key])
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
            head=head+errorcheck(worksheet[key])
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
            head=head+errorcheck(worksheet[key])
        }else{
            head=head+""
        }

        head=head+','
    }
    head =head.replaceAll(undefined,"")
    return head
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
function excel_input(a){
    clear()
    // 模擬按鈕觸發
    console.log(a)
    var head =a[0]
    var item0=a[1]
    var item1=a[2]
    var item2=a[3]
    var item3=a[4]
    var item4=a[5]
    var item5=a[6]
    let totoal = head.split('\n')  
    let clicknum=totoal[5].split(',').length - 1

    while(clicknum >1){
        addimg()
        clicknum--
    }
    
    // 
    let itemnum
    let head_0 = head.split('\n')  
    let item0_0 = item0.split('\n') 
    let item1_0 = item1.split('\n')  
    let item2_0 = item2.split('\n')  
    let item3_0 = item3.split('\n')  
    let item4_0 = item4.split('\n')  
    let item5_0 = item5.split('\n') 
    itemnum = item1_0.length
    while(itemnum>1){
         
        addbtn('item1')
        itemnum--
    }
    itemnum = item2_0.length
    while(itemnum>1){
        addbtn('item2')
        itemnum--
    }
    itemnum = item3_0.length
    while(itemnum>1){
        addbtn('item3')
        itemnum--
    }
    itemnum = item4_0.length
    while(itemnum>1){
        addbtn('item4')
        itemnum--
    }
    itemnum = item5_0.length
    while(itemnum>1){
        addbtn('item5')
        itemnum--
    }
    $("#table1").find('tr').each(function() {
        let head_1= head_0[0].split(',')
        $(this).find('input[type=text],textarea').each(function() {
            this.value= head_1[0]
            head_1.shift()
        })
        head_0.shift()
    });
    $("#item0").find('tr').each(function() {  //第一個TABLE
        let item0_1= item0_0[0].split(',')
        $(this).find('.item0').each(function() {
            this.innerHTML= item0_1[0]
            item0_1.shift()
        })
        item0_0.shift()
    });
    $("#item1").find('tr').each(function() {
        let item1_1= item1_0[0].split(',')
        $(this).find('input[type=text],textarea').each(function() {

            this.value= NEC(item1_1[0])
            
            item1_1.shift()        
        })
        item1_0.shift()
    });
    $("#item2").find('tr').each(function() {
        let item2_1= item2_0[0].split(',')
        $(this).find('input[type=text],textarea').each(function() {

            this.value= NEC(item2_1[0])
            
            item2_1.shift()        
        })
        item2_0.shift()
    });
    $("#item3").find('tr').each(function() {
        let item3_1= item3_0[0].split(',')
        $(this).find('input[type=text],textarea').each(function() {

            this.value= NEC(item3_1[0])
            
            item3_1.shift()        
        })
        item3_0.shift()
    });
    $("#item4").find('tr').each(function() {
        let item4_1= item4_0[0].split(',')
        $(this).find('input[type=text],textarea').each(function() {

            this.value= NEC(item4_1[0])
            
            item4_1.shift()        
        })
        item4_0.shift()
    });
    $("#item5").find('tr').each(function() {
        let item5_1= item5_0[0].split(',')
        $(this).find('input[type=text],textarea').each(function() {

            this.value= NEC(item5_1[0])
            
            item5_1.shift()        
        })
        item5_0.shift()
    });
}