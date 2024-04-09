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
            // console.log('aaa')
            window.location.href = '/'
        } else {
            // console.log('login')
        }
    }
});