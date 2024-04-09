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
            document.getElementById('recent').click();
        }
    }
});

function searchbtn() {
    var id = document.getElementById('searchtext')
    var select = $("#selectlist").val();
    console.log(select)
    $.ajax({
        url: "api/getList",
        type: 'get',
        data: {
            select: select,
            id: id.value,

        },
        error: function (xhr) {
            console.log("error")
        },
        success: function (response) {
            searchget(response)
            console.log(response)
        }
    });
}
function recent_btn() {
    console.log("ewe")
    $.ajax({
        url: "api/recent",
        type: 'get',

        error: function (xhr) {
            console.log("error")
        },
        success: function (response) {

            console.log(response)
            searchget(response)
        }
    });
}
function searchget(response) {
    var select = $("#selectlist :selected").text();
    // var thead = document.getElementById('search_thead')
    // thead.innerHTML=""
    var tbody = document.getElementById('search_tbody')
    tbody.innerHTML = ""
    if (response.length == 0) {
        $("#search_tbody").append(`<tr>
                                    <td>查無${select}</td> 
                                    <td></td>
                                    <td></td>
                                    <td></td>
                                    <td></td>
                                    <td></td>
                                     <td></td>
                                </tr>
                            `)
        return
    }

    for (let i = 0; i < response.length; i++) {
        let id = response[i].ID
        let Day = response[i].Day
        let username = response[i].Username
        let endday = response[i].endDay
        let logo = response[i].LOGO
        let bodynum = response[i].BodyNum
        // <span aria-hidden="true"><button type="button" class="btn btn-danger float-end" style="background-color: red;" onclick="delcheck('${id}')">刪除</button></span>
        // <button type="button" class="btn btn-primary float-end" style="background-color: blue;"onclick="btnn('${id}')">編輯</button>

        $("#search_tbody").append(`
            
                <tr class="alert">
                    <th>${id}</th>
                    <td>${logo}</td>
                    <td>${bodynum}</td>
                    <td>${username}</td>
                    <td>${Day}</td>
                    <td>${endday}</td>
                    <td >
                        <a href="#" class="float-end" onclick="delcheck('${id}')" style="margin-left: 10px; ">
                            <span aria-hidden="true"><img src="images/circle-xmark-regular.svg" style="width:20px;height:20px"> </span>
                        </a>
                        <a href="#" class="float-end" onclick="btnn('${id}')"  >
                            <span aria-hidden="true"><img src="images/editicon.svg" style="width:20px;height:20px"> </span>
                        </a>
 
                    </td>

                </tr> 

            `)
    }
}
var id
function delcheck(nowid) {
    $('#del_modal').modal('show');
    id = nowid;
}
function delbtn() {

    $.ajax({
        url: "api/removetable",
        type: 'post',
        data: {
            id: id,

        },
        error: function (xhr) {
            console.log("error")
        },
        success: function (response) {

            console.log('刪除成功')
            searchbtn()
        }
    });
}
function btnn(e) {
    window.location.href = 'add.html' + '?id=' + e;
}