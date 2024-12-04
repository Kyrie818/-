var loginModule = require('../modules/login.module');


const login = (req, res) => {
  const loginValue = req;
  loginModule.login(loginValue).then((result) => {
    req.session.loggedin = result[0];
    req.session.authInfo = result[1];
    req.session.loginId = result[2];
    req.session.username = req.body.username;
    let mes = ["成功", req.body.username, req.session, req.sessionID];
    res.send(mes); // 成功回傳result結果
  }).catch((error) => { 
    return res.send(error); 
  }); // 失敗回傳錯誤訊息
};


const loginCheck = (req, res) => {
  const loginValue = req;
  loginModule.loginCheck(loginValue).then((result) => {
    res.send(result);
  }).catch((error) => {
    return res.send(error)
  });
}


const signup = (req, res) => {
  const loginValue = req.body;
  loginModule.signup(loginValue).then((result) => {
    res.send(result);
  }).catch((error) => {
    res.send(error);
  });
}


const checkUsername = (req, res) => {
  let information = req.session;
  const loginValue = req.query;
  loginModule.checkUsername(loginValue).then((result) => {
    res.send(result);
  }).catch((error) => {
    res.send(error);
  });
}


const logout = (req, res) => {
  const loginValue = req.body;
  loginModule.logout(loginValue).then(async(result) => {
    await new Promise((resolve, reject) => {
      req.session.destroy((error) => {
        if (error) {
          console.error('Session destroy error:', error);
          reject(error);
        } else {
          console.log("Session is deleted");
          resolve();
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



const GetPermission = (req, res) => {
  console.log('req', req.query)
  let loginValue = req.query;
  loginModule.GetPermission(loginValue).then((result) => {
    res.send(result);
  }).catch((error) => {
    res.send(error);
  });
}




module.exports = {login, loginCheck, signup, checkUsername, logout, GetPermission};