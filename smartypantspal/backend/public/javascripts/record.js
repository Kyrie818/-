var myOffcanvas = document.getElementById('recordshow')
myOffcanvas.addEventListener('show.bs.offcanvas', function () {
	var text =document.getElementById('textid').innerText
	$.ajax({
		url: "api/checkid",
		type: 'get',
		data: {
			id: text,
			
		},
		error: function (xhr) {
			console.log("error")
		},
		success: function(response) {
			record =response[0].record
			if (record==""){
				document.getElementById('timelist').innerText="沒有修改紀錄"
			}else{
				show_record()
			}
			
		}
	});
})
// window.onload=function (){
//     idget()
     
// };
// var record="";
// function idget(){
// 	var getUrlString = location.href;

//     var url = new URL(getUrlString);
//     console.log(url.searchParams.get('id'))
//     if (url.searchParams.get('id') != null){
//         $.ajax({
//             url: "api/checkid",
//             type: 'get',
//             data: {
//                 id: url.searchParams.get('id'),
                
//             },
//             error: function (xhr) {
//                 console.log("error")
//             },
//             success: function(response) {
// 				console.log(response)
//                 record =response[0].record
// 				if (record==""){
// 					document.getElementById('text').innerText="沒有修改紀錄"
// 				}else{
// 					show_record()
// 				}
                
//             }
//         });
//     }else{
// 		document.getElementById('text').innerText="沒有修改紀錄"
// 	}
// }

var a=[];
var num=0;
function show_record(){
	record =record.replaceAll('%end2%','%end%')
	var daytotal= record.split('%end%')
	document.getElementById('cart').innerHTML=""
	for(var i=0;i<daytotal.length-1;i++){
		var htmltext=""

		var year = daytotal[i].split('%year%\n')
		
		htmltext =  htmltext+`<a href="#" class="">${year[0]}</a><ul> `
		var text =year[1].split('%text%')
		console.log(text)
		for(var j=0;j<text.length-1;j++){
			var record_text = text[j].split('%day%\n')
			htmltext=htmltext+`<li><a onclick="record_btn(a[${num}])">${record_text[0]}</a></li>`
			a[num]=record_text[1]
			console.log(a[0],'@@@',num,record_text[0],record_text)
			num=num+1;
			let change_ = record_text[1].split('\n')
			console.log(change_[0],'****')
		}
		htmltext=htmltext+`</ul>`;
		$("#cart").append(`<li>`+htmltext+`</li>`)

	}
	$('.cart>li>a').click(function(event) {
		event.preventDefault();
		$(this).toggleClass('active');
		$(this).siblings('ul').slideToggle(200);
	});
}
function record_btn(a){
	document.getElementById('timelist').innerText=a
}