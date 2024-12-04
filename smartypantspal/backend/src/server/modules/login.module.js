var mariadb = require('mariadb/callback');//引入mariadb
var con = require('../../config/DBconfig');//引入剛剛創建的資料庫設定
const {Encrypt, Decrypt} = require('../controllers/crypto.controller');


//資料庫連線
const pool = mariadb.createPool({
  port: con.port, // 連接阜號
  host: con.host, // 主機名稱 
  user: con.user, // 用戶名稱
  password: con.password, // 資料庫密碼
  database: con.database, // 資料庫名稱,
  connectionLimit: con.connectionLimit
});



//2024/11/29 登入api
const login = (loginValue) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let session_id = loginValue.sessionID;
        let username = loginValue.body.username;
        let password = loginValue.body.password;
        console.log('username: ', username);
        console.log('password: ', password);
        console.log('session_id: ', session_id);
        getAllUser().then(async(result) => {
          if(result.length > 0 && result){
            // console.log(result);
            let loginInfo = result.map((user) => { 
              return {username: Decrypt(user.username), password: user.password, isboss: user.isboss, cipherUsername: user.username};
            });
            // console.log(loginInfo);
            let loginUser = loginInfo.filter((user) => {
              return user.username === username && user.password === password;
            });
            // console.log('loginuser: ', loginUser);
            let loggedin = false;
            if(loginUser.length > 0 && loginUser){
              console.log(loginUser);
              let userInfo = {};
              loggedin = true;
              userInfo.username = loginUser[0].username;
              userInfo.isboss = (loginUser[0].isboss === '使用者');
              sql = 'UPDATE login SET session_id = ? WHERE username = ?';
              await conn.query(sql, [session_id, loginUser[0].cipherUsername]);
              resolve([loggedin, userInfo]);
            }
            else{
              console.log('帳號密碼錯誤');
              reject('帳號密碼錯誤');
            }
            conn.release();
          }
          else{
            console.log('e04沒人');
            reject('e04沒人');
          }
        });
      }
    });
  });
}



//2024/12/1 check_username api => 檢查使用者帳戶是否有重複
const checkUsername = (loginValue) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let username = loginValue.username;
        console.log('81:', username);
        if(username){
          console.log('enter');
          let sql = 'SELECT username FROM login';
          conn.query(sql, (error, result) => {
            if(error){
              reject(error);
            }
            else{
              if(result.length > 0 && result){
                allUser = result.map((user) => {
                  return Decrypt(user.username);
                });
                console.log('username:', username);
                console.log('alluser:', allUser);
                if(allUser.includes(username)){
                  console.log('用戶已存在');
                  resolve('用戶已存在');
                  // return;
                }
                else{
                  console.log('沒重複');
                  resolve('沒重複');
                }
              }
              else{
                console.log('e04沒人阿');
                resolve('e04沒人阿');
              }
            }
            conn.release();
          });
        }
        else{
          console.log('請輸入使用者名稱');
          resolve('請輸入使用者名稱');
        }
      }
    });
  });
}




const loginCheck = (loginValue) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let session_id = loginValue.sessionID;
        let username = loginValue.session.username;
        let loggedin = loginValue.session.loggedin;
        console.log('135username', username);
        if(username){
          let allUser = getAllUser();
          let loginInfo = allUser.map((user) => { 
            return {username: Decrypt(user.username), isboss: user.isboss, session_id: user.session_id};
          });
          let loginUser = loginInfo.filter((user) => {
            return user.username === username && user.password === password;
          });
          if(loginUser){
            let sessionInfo = [loginUser[0].session_id, session_id, loginUser[0].username, loginUser[0].isboss, loggedin];
            console.log(sessionInfo);
            resolve(sessionInfo);
          }
          else{
            resolve('e04');
            console.log('e04');
          }

        }
        else{
          console('e04');
          reject('e04');
        }
      }
    });
  });
}



//2024/11/30 註冊帳號api
const signup = (loginValue) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError) {
        reject(connectionError);
      }
      else{
        let username = loginValue.username;
        let password = loginValue.password;
        console.log('username:', username);
        let sql = 'SELECT username FROM login';
        if(username && password){
          conn.query(sql, (error, result) => {
            if(error){
              console.log('e04', error);
              reject(error);
            }
            else{
              let allUser;
              if(result.length > 0 && result){
                allUser = result.map((user) => {
                  return Decrypt(user.username);
                });
                console.log('alluser:', allUser);
                if(allUser.includes(username)){
                  console.log('用戶已存在');
                  resolve('用戶已存在');
                  return;
                }
              }
              let sql = 'INSERT INTO login(username, password, isboss, session_id) VALUES(?, ?, ?, ?)';
              conn.query(sql, [Encrypt(username), password, '使用者', 'NOT Login'], (result, error) => {
                if(error){
                  reject(error);
                }
                else if(result.affectedRows === 1){
                  console.log('用戶新增成功');
                  resolve('用戶新增成功');
                }
                conn.release();
              });
            }
            conn.release();
          });
        }
        else{
          console.log('請輸入完整資料');
          reject('請輸入完整資料!');
        }
      }
    });
  });
}




const logout = (loginValue) => {
  return new Promise((resolve, reject) => {
    pool.getConnection(async(connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let username = loginValue.username;
        console.log('username:', username);
        let alluser = await getAllUser();
        let loginUser = alluser.map((user) => {
          return {username: Decrypt(user.username), cipherUsername: user.username};
        });
        console.log('loginUser:', loginUser);
        let user = loginUser.filter((user) => {
          return user.username === username;
        });
        console.log('user:', user);
        if(user.length > 0 && user){
          let cipherUsername = user[0].cipherUsername;
          let sql = 'UPDATE login SET session_id = ? WHERE username = ?';
          conn.query(sql, [null, cipherUsername], (error, result) => {
            if(error){
              reject(error);
            }
            else{
              resolve(result);
            }
            conn.release();
          });
        }
        else{
          console.log('e04沒有這個人啊');
        }
      }
    });
  });
}




const GetPermission = (loginValue) => {
  return new Promise((resolve, reject) => {
    pool.getConnection(async(connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        console.log('274value:', loginValue);
        let username = loginValue.username;
        console.log('276username', username);
        let allUser = await getAllUser();
        let loginUser = allUser.map((user) => {
          console.log(Decrypt(user.username));
          return {'username': Decrypt(user.username), 'isboss': user.isboss};
        });
        loginUser = loginUser.filter((user) => {
          return user.username === username;
        });
        let permission = false;
        console.log(loginUser)
        if(loginUser && loginUser[0].isboss === '管理員'){
          permission = true;
        }
        resolve(permission);
      }
    })
  })
}



const getAllUser = (username) => {
  console.log('*********************')
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let sql = 'SELECT * FROM login';
        conn.query(sql, (error, result) => {
          if(error){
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





module.exports = {login, loginCheck, signup, checkUsername, logout, GetPermission};
