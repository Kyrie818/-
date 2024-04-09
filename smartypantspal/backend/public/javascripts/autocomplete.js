document.addEventListener('keydown', (event) => {//建立下拉式選單
  // consol e.log(event.target)
  let id = event.target
  let check = event.target.parentElement.parentElement.parentElement.id
  if (check == 'item1' || check == 'item2' || check == 'item3' || check == 'item4' || check == 'item5') {//判斷輸入是否在item1到item5內
    $(id).autocomplete({
      max:1,
      autoFill:true,
      cacheLength:5,
      minLength: 2,
      mustMatch: true,
      autoFocus:true,
      scrollHeight: 22000,
      source: function (request, response) {
            $.ajax({
              url: "api/autoo",
              type: 'get',
              dataType: 'json',
                data: {
                    key: request.term,    //Name欄位輸入的資訊傳給後端
                },
                error: () => {
                        alert('Uploading error!')
                      },
                //成功取得資料後用Map來整理回傳的資料
                success: function (data) { 
                  console.log('sucessaaa',data)
                    response($.map(data, function (item) { //map
                        console.log('sucess')
                        console.log(item.data); //練習時印出來方便觀看資料的長相
                          return {                           
                              lable : item.data,
                              value : item.data
                          };
                    }));
                }
            });
        },
      //   create: function (event, ui) {
      //     $(this).data('ui-autocomplete')._renderItem  = function (ul, item) {
      //         return $("<li>").attr('data-value', item.label).append(
      //             $("<div>").addClass('ui-menu-item-wrapper').append(
      //                 $("<b>").html(item.label).append(
      //                     $("<small>").addClass('text-muted pl-2').html(item.price)
      //                 )
      //             )
      //         ).appendTo(ul);
      //     };
      // },
        autoFocus:true,
        // select: function( event, ui ) {},
        // focus: function( event, ui ) {}
      // focus: function(event,ui ) { //mouse
      //   $( e ).html( ui.item.lable );
      //   const len = $( e ).text().length
      //   const in_ = document.getElementById(this_)
      //   const range = document.createRange()
      //   const sel = window.getSelection()
      //   range.setStart(in_.childNodes[0],len) 
      //   range.collapse(true);
      //   sel.removeAllRanges();
      //   sel.addRange(range);
      //   return false;
      // },
      // select: function(event,ui) { //chose one
      //   $( e ).html( ui.item.lable );
      //   const len = $( e ).text().length

    })
    
    // .autocomplete( "instance" )._renderItem = function( ul, item ) { //push li
    //   return $( "<li>" )
    //     .append(    //   //   const in_ = document.getElementById(this_)
    //   //   const range = document.createRange()
    //   //   const sel = window.getSelection()
    //   //   range.setStart(in_.childNodes[0],len) 
    //   //   range.collapse(true);
    //   //   sel.removeAllRanges();
    //   //   sel.addRange(range);
    //   //   return false;
    //   // }, "<div>" + Object.values(item)[0] + "</div>" )
    //     .appendTo( ul )
    // };
   }

});


