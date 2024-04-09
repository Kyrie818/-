 
 
var username =""
function loginbtn(){
    var password = document.getElementById('password').value
    var email = document.getElementById('email').value
    $.ajax({
        url: "loginn",
        type: 'post',
        data: {
            
            email: email,
            password:password,
            
        },
        error: function (xhr) {
            console.log("error")
        },
        success: function(response) {

            let sucess = response[0]
            // let username = response[1]
            
            if(sucess=='成功') {
                window.location.href = "homepage.html";
            }else{
                var logintext=  document.getElementById('login_text')
             
                logintext.innerText=response
                logintext.style.color="red";
      
            }
       
        }
    });
}
var emailcheck=false
var usernamecheck=false
function check_email(email){
    return new Promise(function(resolve, reject) {
        var error_text =document.getElementById('error_text')
        $.ajax({
            url: "check_email",
            type: 'post',
            data: {    
                email: email,
            
            },
            error: function (xhr) {
                console.log("error")
            },
            success: function(response) {
                console.log(response)
                if(response!="沒重複!"){
                    error_text.innerText =response
                    emailcheck=false
                }else{
                    emailcheck=true
                }
            }
        });
        setTimeout(function(){
            resolve(emailcheck)
        },100);
    });

}
function check_username(username){
    return new Promise(function(resolve, reject) {
        var error_text =document.getElementById('error_text')
        $.ajax({
            url: "check_username",
            type: 'post',
            data: {    
                username: username,
            
            },
            error: function (xhr) {
                console.log("error")
            },
            success: function(response) {
                console.log(response)
                if(response!="沒重複!"){
                    if (error_text.innerText!=""){
                        error_text.innerText =error_text.innerText+"/"+response 
                    }else{
                        error_text.innerText =response 
                    }
                    usernamecheck=false
                }else{
                    usernamecheck=true
                }
            }
        });
        setTimeout(function(){
            resolve(usernamecheck)
        },100);
     
    });
}
async function signupbtn(){
    
    var error_text =document.getElementById('error_text')
    error_text.innerText=""
    var password = document.getElementById('signup_password').value
    var password2 = document.getElementById('signup_password2').value
    var email = document.getElementById('signup_email').value
    let username = document.getElementById('signup_username').value
     
    const checkemail= await check_email(email)
    const checkusername= await check_username(username)
    console.log(checkemail +'and'+checkusername)
    console.log("12321")
    if(checkemail==true && checkusername==true){

        console.log(password2)
        if(password == password2){
            $.ajax({
                url: "signup",
                type: 'post',
                data: {
                    
                    email: email,
                    password:password,
                    username:username,
                    
                },
                error: function (xhr) {
                    console.log("error")
                },
                success: function(response) {
        
                    alert("註冊成功，歡迎使用者，請登入頁面!")
                    window.location.href='/'
                }
            });
        }else{
            error_text.innerText="密碼輸入不相同"
        }
    } 
    // $.ajax({
    //     url: "signup",
    //     type: 'post',
    //     data: {
            
    //         email: email,
    //         password:password,
    //         username:username,
            
    //     },
    //     error: function (xhr) {
    //         console.log("error")
    //     },
    //     success: function(response) {
 
    //         console.log(response)
    //     }
    // });
}
function Logout(){
 
    $.ajax({
        url: "logout",
        type: 'post',
  
        error: function (xhr) {
            console.log("error")
        },
        success: function(response) {
            if(response=="登出"){
                window.location.href='/'
            }
        }
    });
}