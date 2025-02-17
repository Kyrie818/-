var mariadb = require('mariadb/callback');  // 引入mariadb
var con = require('../../config/DBconfig');  // 引入資料庫設定
const {Encrypt, Decrypt} = require('../controllers/crypto.controller');  //加解密函數
const { addRecord } = require('./article.module'); // 引用紀錄API



// 資料庫連線
const pool = mariadb.createPool({
  port: con.port, // 連接阜號
  host: con.host, // 主機名稱 
  user: con.user, // 用戶名稱
  password: con.password, // 資料庫密碼
  database: con.database, // 資料庫名稱,
  connectionLimit: con.connectionLimit
});



// 登入
const login = (loginValue) => {
  return new Promise((resolve, reject) => {
    pool.getConnection(async(connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let session_id = loginValue.sessionID;
        let username = loginValue.body.username;
        let password = loginValue.body.password;
        if(username){
          let user = await checkUser(username);
          if(user && user.length > 0){
            loginValue.session.loggedin = false;
            if(user[0].password === password){ 
              let userInfo = {};
              userInfo.username = user[0].username;
              userInfo.isboss = (user[0].isboss === '管理者');
              userInfo.login_id = user[0].login_id;
              loginValue.session.loggedin = true;
              loginValue.session.authInfo = userInfo;
              loginValue.session.login_id = user[0].login_id;
              loginValue.session.username = username;
              sql = 'UPDATE login SET session_id = ? WHERE login_id = ?';
              await conn.query(sql, [session_id, user[0].login_id]);
              conn.release();
              let message = ["成功", loginValue.session.username, loginValue.session, loginValue.sessionID];

              const record_action = '登入';

              addRecord(userInfo.login_id, record_action)
                .then(
                  (result) => {
                    resolve(message);
                  }
                )
                .catch(
                  (err) => {
                    reject(err);
                  }
                )


            }
            else{
              console.log('帳號密碼錯誤');
              resolve('帳號密碼錯誤');
            }
          }
          else{
            console.log('帳號密碼錯誤');
            resolve('帳號密碼錯誤');
          }
        }
        else{
          console.log('請輸入您的帳號密碼!')
          resolve('請輸入您的帳號密碼!');
        }
      }
    });
  });
}



// 註冊帳號
const signup = (username, password) => {
  return new Promise((resolve, reject) => {
    pool.getConnection(async(connectionError, conn) => {
      if(connectionError){
        console.log(connectionError);
        reject(connectionError);
      }
      else{
        console.log('username:', username);
        if(username && password){
          let user = await checkUser();
          if(user && user.length > 0){
            console.log('用戶已存在');
            resolve('用戶已存在');
            return;
          }
          else{
            let sql = 'INSERT INTO login(username, password, isboss, session_id) VALUES(?, ?, ?, ?)';
            conn.query(sql, [Encrypt(username), password, '使用者', 'NOT Login'], (error, result) => {
              if(error){
                console.log('MODULE錯誤!!!!!!!!，錯誤訊息: ', error);
                reject(error);
              }
              else if(result.affectedRows === 1){
                console.log('用戶新增成功');
                resolve(result.insertId);
              }
              conn.release();
            });
          }
        }
        else{
          console.log('請輸入完整資料');
          reject('請輸入完整資料!');
        }
      }
    });
  });
}



// 登出
const logout = (login_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection(async(connectionError, conn) => {
      if(connectionError){
        console.log(connectionError);
        reject(connectionError);
      }
      else{
        console.log('122:', login_id)
        let sql = 'UPDATE login SET session_id = ? WHERE login_id = ?'
        conn.query(sql, [null, login_id], (error, result) => {
          if(error){
            console.log(error);
            reject(error);
          }
          else{
            console.log(result);
            resolve('更新成功');
          }
          conn.release();
        });
      }
    });
  });
}



// 取得使用者權限
const GetPermission = (login_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        console.log(connectionError);
        reject(connectionError);
      }
      else{
        let sql = 'SELECT isboss FROM login WHERE login_id = ?';
        conn.query(sql, login_id, (error, result) => {
          if(error){
            console.log(error);
            reject(error);
          }
          else{
            resolve(result[0].isboss);
          }
          conn.release();
        });
      }
    });
  });
}



// 切換頁面檢查身分
const loginCheck = (login_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let sql = 'SELECT login_id, username, isboss, session_id FROM login WHERE login_id = ?';
        conn.query(sql, login_id, (error, result) => {
          if(error){
            console.log(error);
            reject(error);
          }
          else{
            resolve(result);
          }
          conn.release();
        });
      }
    });
  });
}



// 更新密碼
const ChangePassword = (loginValue) => {
  return new Promise((resolve, reject) => {
    pool.getConnection(async(connectionError, conn) => {
      if(connectionError){
        console.log(connectionError);
        reject(connectionError);
      }
      else{
        let login_id = loginValue.session.login_id;
        let password = loginValue.body.params.newPassword;
        if(password){
          let isSamePassword = await CheckPassword(login_id, password);
          console.log(isSamePassword);
          if(isSamePassword){
            resolve({'check': false, 'message': '新密碼不能與舊密碼相同'});
            conn.release();
          }
          else{
            sql = 'UPDATE login SET password = ? WHERE login_id = ?';
            conn.query(sql, [password, login_id], (error, result) => {
              if(error){
                console.log(error);
                reject(error);
              }
              else{
                console.log(result);
                resolve({'check': true, 'message': '密碼更改成功'});
              }
              conn.release();
            });
          }
        }
        else{
          console.log('未輸入密碼');
          resolve({'check': false, 'message': '未輸入密碼'});
          conn.release();
        }
      }
    });
  });
}



// 檢查新舊密碼是否重複
const CheckPassword = (login_id, password) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        console.log(connectionError);
        reject(connectionError);
      }
      else{
        let sql = 'SELECT password FROM login WHERE login_id = ?';
        conn.query(sql, login_id, (error, result) => {
          if(error){
            console.log(error);
            reject(error);
          }
          else{
            let oldPassword = result[0].password;
            if(oldPassword === password){
              resolve(true);
            }
            else{
              resolve(false);
            }
          }
          conn.release();
        });
      }
    });
  });
}



// 檢查使用者是否存在資料庫
const checkUser = (username) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        console.log(connectionError);
        reject(connectionError);
      }
      else{
        let sql = 'SELECT * FROM login';
        conn.query(sql, (error, result) => {
          if(error){
            console.log(error);
            reject(error);
          }
          else{
            if(result && result.length > 0){
              let allUser = result.map((user) => {
                return {'login_id': user.login_id, 'username': Decrypt(user.username), 'password': user.password, 'isboss': user.isboss, 'session_id': user.session_id};
              });
              let loginUser = allUser.filter((user) => {
                return user.username === username;
              });
              resolve(loginUser);
            }
            else{
              resolve([]);
            }
          }
          conn.release();
        });
      }
    });
  });
}



// 辰翰 2025/2/10 寫入學生所修習之課程
const assignUserToCourse = (class_id, login_id) => {

  return new Promise(
      (resolve, reject) => {
        pool.getConnection(
          (connError, conn) => {
            if (connError) {
              reject(connError);
            }
            else {

              let mysqlbody = `
                INSERT INTO class_student
                  (class_id, login_id)
                VALUES
                  (${class_id}, ${login_id});
              `
              conn.query(
                mysqlbody,
                (error, result) => {
                  if (error) {
                    console.log('幹SQL錯誤!!!!!!!!!!!', error);
                    reject(error);
                  }
                  else {
                    resolve(result);
                  }
                  conn.release();
                }
              )
            }
          }
        )
      }
    )

}



module.exports.login = login;
module.exports.loginCheck = loginCheck;
module.exports.signup = signup;
module.exports.checkUser = checkUser;
module.exports.logout = logout;
module.exports.GetPermission = GetPermission;
module.exports.ChangePassword = ChangePassword;
module.exports.CheckPassword = CheckPassword;
module.exports.assignUserToCourse = assignUserToCourse;