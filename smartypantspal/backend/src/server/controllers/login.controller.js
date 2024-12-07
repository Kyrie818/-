var loginModule = require('../modules/login.module');



// 登入
const login = (req, res) => {
  loginModule.login(req).then((result) => {
    res.send(result); 
  }).catch((error) => { 
    return res.send(error); 
  }); 
};



// 切換頁面檢查身分
const loginCheck = (req, res) => {
  let session_id = req.sessionID;
  let username = req.session.username;
  let loggedin = req.session.loggedin;
  if(username){
    loginModule.checkUser(username).then((result) => {
      let sessionInfo = [result[0].session_id, session_id, result[0].username, result[0].isboss, loggedin, result[0].login_id];
      res.send(sessionInfo);
    }).catch((error) => {
      console.log(error);
      res.send(error);
    })
  }
  else{
    console.log('尚未登入');
    res.send('尚未登入');
  }
}



// 註冊帳號
const signup = (req, res) => {
  const loginValue = req.body;
  loginModule.signup(loginValue).then((result) => {
    res.send(result);
  }).catch((error) => {
    res.send(error);
  });
}



// 檢查使用者帳號是否有使用
const checkUsername = (req, res) => {
  console.log(req);
  let username = req.body.username;
  console.log('49', username);
  if(username){
    loginModule.checkUser(username).then((result) => {
      console.log('45:', result);
      if(result && result.length > 0){
        console.log('用戶已存在');
        res.send('用戶已存在');
      }
      else{
        console.log('沒重複!');
        res.send('沒重複!');
      }
    }).catch((error) => {
      console.log(error);
      res.send(error);
    });
  }
  else{
    console.log('請輸入使用者名稱');
    res.send('請輸入使用者名稱');
  }
}



// 登出
const logout = (req, res) => {
  const loginValue = req.session;
  loginModule.logout(loginValue).then(async(result) => {
    await new Promise((resolve, reject) => {
      req.session.destroy((error) => {
        if (error) {
          console.error('Session destroy error:', error);
          reject(error);
        } 
        else {
          console.log("Session is deleted");
          resolve('刪除成功');
        }
      });
    });
    res.clearCookie('connect.sid');
    res.send('登出成功');
  }).catch((error) => {
    console.log(error);
    res.send('登出失敗');
  });
}



// 取得權限
const GetPermission = (req, res) => {
  console.log('req', req.query)
  let username = req.query.username;
  if(username){
    loginModule.checkUser(username).then((result) => {
      if(result && result.length > 0){
        console.log(result);
        res.send(result[0].isboss === '管理員');
      }
      else{
        console.log('e04');
        res.send('e04');
      }
    }).catch((error) => {
      console.log(error);
      res.send(error);
    });
  }
  else{
    console.log('請輸入使用者名稱');
    res.send('請輸入使用者名稱');
  }
}



// 更新使用者密碼
const ChangePassword = (req, res) => {
  loginModule.ChangePassword(req).then((result) => {
    res.send(result);
  }).catch((error) => {
    res.send(error);
  });
}





module.exports = {login, loginCheck, signup, checkUsername, logout, GetPermission, ChangePassword};