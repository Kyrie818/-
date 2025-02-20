var loginModule = require('../modules/login.module');
var articleModule = require('../modules/article.module');
const {Encrypt, Decrypt} = require('../controllers/crypto.controller');  //加解密函數
const { addRecord, GetAllRegistry } = require('../modules/article.module'); // 引用教師系統API



// 登入
const login = async(req, res) => {
  try{
    let session_id = req.sessionID;
    let username = req.body.username;
    let password = req.body.password;
    if (username) {
      // 檢查使用者是否存在資料庫
      let user = await loginModule.checkUser(username);
      if (user && user.length > 0) {
        req.session.loggedin = false;
        if (user[0].password === password) {
          req.session.isboss = (user[0].isboss === '管理員');
          req.session.loggedin = true;
          req.session.login_id = user[0].login_id;
          req.session.username = username;

          // 記錄登入資訊
          await loginModule.login(session_id, user[0].login_id)

          // 記錄登入行為
          const record_action = '登入';
          await articleModule.addRecord(user[0].login_id, record_action)
          
          // 取得該學生對應的修課資訊
          const courseInfo = await articleModule.getCourseInfoByUsername(user[0].login_id);
          req.session.courseInfo = courseInfo

          // 設定回傳值
          let returnValue = {
            session: req.session
          }

          console.log('\nsession資訊 ---------------------------------------------------\n\n', req.session, '\n\n----------------------------------------------------------------\n'); 
          res.send(returnValue);


        }
        else {
          res.send('密碼錯誤');
        }
      }
      else {
        res.send('不存在此帳號');
      }
    }
    else {
      res.send('請輸入您的帳號密碼!');
    }
  }catch(error){
    console.log('error message: ', error);
    res.send(error);
  }
};



// 切換頁面檢查身分
const loginCheck = (req, res) => {
  let session_id = req.sessionID;
  let loggedin = req.session.loggedin;
  let login_id = req.session.login_id;
  if(login_id){
    loginModule.loginCheck(login_id).then((result) => {
      if(result && result.length > 0){
        let sessionInfo = [result[0].session_id, session_id, Decrypt(result[0].username), result[0].isboss, loggedin, result[0].login_id];
        res.send(sessionInfo);
      }
      else{
        console.log('e04');
        res.send('e04');
      }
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
const signup = async (req, res) => {

  let username = req.body.username;
  let password = req.body.password;

  try {

    // 註冊並取得該學生之 login_id
    const login_id = await loginModule.signup(username, password);
    // 獲取所有課程之註冊表
    const allRegistry = await GetAllRegistry();
    // 過濾出該學生之註冊資訊
    const filteredRegistry = allRegistry.filter(item => item.username == username);
    // 取得該學生所修的所有課程之 class_id
    const coursesTakenByTheStudent = filteredRegistry.map(item => item.class_id);
    // 寫入學生所修習之課程
    const InsertPromises = coursesTakenByTheStudent.map(
      class_id => {
        return loginModule.assignUserToCourse(class_id, login_id)
      }
    )

    Promise.all(InsertPromises)
    .then(
      (result) => {
        res.send(result);
      }
    )
    .catch(
      (error) => {
        res.send(error);
      }
    );
    
  }
  catch (error) {
      console.log('錯誤!!!!!!!!!!!: ', error);
      res.status(500).send({ error: error.message });
  }

}



// 檢查使用者帳號是否有使用
const checkUsername = (req, res) => {
  let username = req.body.username;
  if(username){
    loginModule.checkUser(username).then((result) => {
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
  
  let remainingQueries = 2;
  const login_id = req.session.login_id;

  const check_queryFinished = () => {

    remainingQueries--;

    if (remainingQueries == 0) {
      res.send('登出成功');
    }

  }

  loginModule.logout(login_id)
    .then(
      async(result) => {
        await new Promise(
          (resolve, reject) => {
            req.session.destroy(
              (error) => {

                if (error) {
                  console.error('Session destroy error:', error);
                  reject(error);
                }
                else {
                  console.log("Session is deleted");
                  resolve('刪除成功');
                }

              }
            );
          }
        );

        res.clearCookie('connect.sid');
        check_queryFinished();

      }
    )
    .catch(
      (error) => {
        console.log(error);
        res.send('登出失敗');
      }
    );

  const record_action = '登出';

  addRecord(login_id, record_action)
    .then(
      (result) => {
        check_queryFinished();
      }
    )
    .catch(
      (err) => {
        res.send(err);
      }
    )



}



// 取得權限
const GetPermission = (req, res) => {
  let login_id = req.session.login_id;
  if(login_id){
    loginModule.GetPermission(login_id).then((result) => {
      if(result && result.length > 0){
        console.log(result);
        res.send(result === '管理員'); // 如果得到的帳號為管理員則回傳 true ，反之 false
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





module.exports.login = login;
module.exports.loginCheck = loginCheck;
module.exports.signup = signup;
module.exports.checkUsername = checkUsername;
module.exports.logout = logout;
module.exports.GetPermission = GetPermission;
module.exports.ChangePassword = ChangePassword;