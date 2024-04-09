var express = require('express');//引入函式庫並建立 express instance

var router = express.Router();
var mariadb = require('mariadb/callback');//引入mariadb
var con = require('../../config/DBconfig');//引入剛剛創建的資料庫設定

/* GET home page. */
// router.get('/', function(req, res, next) {
//   res.render('index', { title: 'Express' });
// });
const pool = mariadb.createPool({
  port: con.port, // 連接阜號
  host: con.host, // 主機名稱 
  user: con.user, // 用戶名稱
  password: con.password, // 資料庫密碼
  database: con.database, // 資料庫名稱,
  connectionLimit: con.connectionLimit
});
/* mariadb連線測試 */
router.get('/sql', (req, res) => {

  pool.getConnection((err, conn) => {
    if (err) {
      console.log("not connected due to error: " + err);
    } else {
      console.log("connected ! connection id is " + conn.threadId);
      res.send('連線成功!');
      conn.end(); //release to pool
    }
  });
});
var authInfo = {}
router.post('/loginn', function (request, response) {

  pool.getConnection((err, conn) => {
    console.log(request.session, "!!!",request.cookies, request.headers['cookie'],request.headers.cookie)
    if (err) {
      console.log("not connected due to error: " + err);
    } else {

      let email = request.body.email;
      let password = request.body.password;
      console.log(email,password,request.body,request.query,'%%%&&&')
      request.session.loggedin = false;
      // Ensure the input fields exists and are not empty
      if (email && password) {
        // Execute SQL query that'll select the account from the database based on the specified username and password
        pool.query('SELECT * FROM login WHERE email = ? AND password = ?', [email, password], function (error, results, fields) {
          // If there is an issue with the query, output the error
          if (error) throw error;
          // If the account exists
          if (results.length > 0) {
            // Authenticate fthe user

            request.session.loggedin = true;
            request.session.username = results[0].username;
            // console.log(results,"^^^^")
            console.log(results,"^^^^",results[0]['isboss'])
            if(results[0]['isboss'] == '管理員'){
              permissions = true
            }else{
              permissions = false
            }
            authInfo = { 'name': request.session.username, 'isboss': permissions }
            //登入
            request.session.authInfo = authInfo
            console.log(request.session.authInfo, '###', request.session, '***', request.sessionID)

            // 上傳session id
            pool.query('UPDATE login SET session_id=? WHERE username = ?', [request.sessionID, request.session.username], function (error, results, fields) {
              // If there is an issue with the query, output the error
              if (error) {
                console.error('SQL error: ', error);// 寫入資料庫有問題時回傳錯誤
                reject(error);
              } else {
                console.log("session id updata")
                console.log(request.session.username);
              }
              conn.end();
            });


            // Redirect to home page
            let mes = ["成功", request.session['username'],request.session]

            response.send(mes);

          } else {
            response.send('帳號或密碼輸入錯誤!');
            console.log("帳號或密碼輸入錯誤")
          }
          conn.end();
        });
      } else {
        response.send('請輸入您的帳號密碼!');
        conn.end();
      }

      // console.log(request.session,'%%%%%%%%%%')

    }
  });
});
router.post('/check_email', function (request, response) {
  pool.getConnection((err, conn) => {
    if (err) {
      console.log("not connected due to error: " + err);
    } else {
      let email = request.body.email;
      // Ensure the input fields exists and are not empty
      if (email) {
        // Execute SQL query that'll select the account from the database based on the specified username and password
        pool.query('SELECT * FROM login WHERE email = ? ', [email], function (error, results, fields) {
          // If there is an issue with the query, output the error
          if (error) throw error;
          // If the account exists
          if (results.length > 0) {
            // Authenticate the user
            // Redirect to home page
            response.send('信箱已註冊');

          } else {
            response.send('沒重複!');
          }
          conn.end();
        });
      } else {
        response.send('請輸入信箱!');
        conn.end();
      }
    }
  });
});

router.post('/check_username', function (request, response) {
  pool.getConnection((err, conn) => {
    if (err) {
      console.log("not connected due to error: " + err);
    } else {
      let username = request.body.username;
      // Ensure the input fields exists and are not empty
      if (username) {
        // Execute SQL query that'll select the account from the database based on the specified username and password
        pool.query('SELECT * FROM login WHERE username = ? ', [username], function (error, results, fields) {
          // If there is an issue with the query, output the error
          if (error) throw error;
          // If the account exists
          if (results.length > 0) {
            // Authenticate the user
            // Redirect to home page
            response.send('使用者已存在');

          } else {
            response.send('沒重複!');
          }
          conn.end();
        });
      } else {
        response.send('請輸入使用者名稱!');
        conn.end();
      }
    }
  });
});
router.post('/signup', function (request, response) {

  pool.getConnection((err, conn) => {
    if (err) {
      console.log("not connected due to error: " + err);
    } else {
      let email = request.body.email;
      let password = request.body.password;
      let username = request.body.username;
      let id = request.sessionID

      request.session.loggedin = false;
      // console.log(request,'asdasdasd')
      // Ensure the input fields exists and are not empty
      if (email && password && username) {
        // Execute SQL query that'll select the account from the database based on the specified username and password
        pool.query('INSERT INTO login(email,password,username,isboss,session_id) value (?,?,?,?,?) ', [email, password, username, '使用者', 'NOT Login'], function (error, results, fields) {
          // If there is an issue with the query, output the error
          if (error) {
            console.error('SQL error: ', error); // 寫入資料庫有問題時回傳錯誤
          } else if (results.affectedRows == 1) {
            response.send('用戶新增成功');
          }
          conn.end();
        });
      } else {
        response.send('請輸入完整資料!');
        conn.end();
      }
    }
  });
});

//權限更新
router.post('/updata_permission', function (request, response) {

  pool.getConnection((err, conn) => {
    if (err) {
      console.log("not connected due to error: " + err);
    } else {
      let user = request.body.user
      let permission = request.body.permission;
      console.log(request.body)
      // Execute SQL query that'll select the account from the database based on the specified username and password
      let query = 'update login set isboss ="' + permission + '" where username = "' + user + '"'
      console.log(query)
      pool.query(query, function (error, results, fields) {
        // If there is an issue with the query, output the error
        if (error) {
          console.error('SQL error: ', error); // 寫入資料庫有問題時回傳錯誤
        } else {
          response.send(results);
        }
        conn.end();
      });

    }
  });
});

//權限介面
router.get('/permission_interface', function (request, response) {
  // If the user is loggedin
  pool.getConnection((err, conn) => {
    if (err) {
      console.log("not connected due to error: " + err);
    } else {
      // Ensure the input fields exists and are not empty
      // Execute SQL query that'll select the account from the database based on the specified username and password
      pool.query('SELECT * FROM login ', function (error, results, fields) {
        // If there is an issue with the query, output the error
        if (error) throw error;
        // If the account exists

        // console.log(results[0].session_id,,"%%%")

        response.send(results)
        response.end();
        conn.end();
      });

    }
  });
  // Not logged in
  // response.send(request.session);
});
// router.get('/test', function (request, response) {
//   // If the user is loggedin
//   pool.getConnection((err, conn) => {
//     if (err) {
//       console.log("not connected due to error: " + err);
//       response.status(500).send('Server error');
//       return; // 提前返回，避免进一步执行
//     } else {
//       console.log(request.session.username, 'adssad',request.session)
//       let username = request.session.username;
//       response.send('test',request.session)
//       // Ensure the input fields exists and are not empty
//       // if (username) {
//       //   // Execute SQL query that'll select the account from the database based on the specified username and password
//       //   pool.query('SELECT * FROM login WHERE username = ? ', [username], function (error, results, fields) {
//       //     // If there is an issue with the query, output the error
//       //     if (error) throw error;
//       //     // If the account exists

//       //     // console.log(results[0].session_id,,"%%%")
//       //     let sessionid = [results[0].session_id, request.sessionID, results[0].username, results[0].isboss]
//       //     response.send(sessionid)
//       //     conn.end();
//       //   });
//       // } else {
//       //   response.send('error')
//       //   response.end();
//       // }
//     }
//   });
//   // Not logged in
//   // response.send(request.session);
// });

router.get('/login_check', function (request, response) {
  // If the user is loggedin
  pool.getConnection((err, conn) => {
    if (err) {
      console.log("not connected due to error: " + err);
      response.status(500).send('Server error');
      return; // 提前返回，避免进一步执行
    } else {
      console.log(request.session.username, 'adssad',request.session,request.sessionID)
      let username = request.session.username;
      // Ensure the input fields exists and are not empty
      if (username) {
        // Execute SQL query that'll select the account from the database based on the specified username and password
        pool.query('SELECT * FROM login WHERE username = ? ', [username], function (error, results, fields) {
          // If there is an issue with the query, output the error
          if (error) throw error;
          // If the account exists

          // console.log(results[0].session_id,,"%%%")
          let sessionid = [results[0].session_id, request.sessionID, results[0].username, results[0].isboss,request.session.loggedin]
          console.log(sessionid)
          response.send(sessionid)
          conn.end();
        });
      } else {
        response.send('error')
        response.end();
      }
    }
  });
  // Not logged in
  // response.send(request.session);
});

// router.post('/logout', function (request, response) {
//   // If the user is loggedin
//   let infomation = request.session
//   console.log(infomation,'@@@',request.session)
//   // delete session id
//   pool.getConnection((err, conn) => {
//     if (err) {
//       console.log("not connected due to error: " + err);
//     } else {
//       pool.query('UPDATE login SET session_id=? WHERE username = ?', [null, infomation.username], function (error, results, fields) {
//         // If there is an issue with the query, output the error
//         if (error) {
//           console.error('SQL error: ', error);// 寫入資料庫有問題時回傳錯誤
//           // reject(error);
//         } else {
//           console.log("session is delete")
//           // Not logged in
//           request.session.destroy();

//           response.send("登出");
//         }
//         conn.end();
//       });
//     }
//   });
// });
router.post('/logout', async (request, response) => {
  let information = request.session;

  // 使用连接池获取连接
  pool.getConnection(async (err, conn) => {
    if (err) {
      console.log("not connected due to error: " + err);
      return response.status(500).send("数据库连接失败");
    }

    try {
      // 更新数据库中的 session_id 为 null
      await new Promise((resolve, reject) => {
        conn.query('UPDATE login SET session_id=? WHERE username = ?', [null, information.username], (error, results) => {
          conn.end(); // 释放连接
          if (error) {
            console.error('SQL error: ', error);
            reject(error);
          } else {
            console.log("Session ID in database is deleted");
            resolve(results);
          }
        });
      });

      // 销毁 session
      await new Promise((resolve, reject) => {
        request.session.destroy((error) => {
          if (error) {
            console.error('Session destroy error:', error);
            reject(error);
          } else {
            console.log("Session is deleted");
            resolve();
          }
        });
      });

      // 可选：清除浏览器的 session cookie
      response.clearCookie('connect.sid');

      response.send("登出成功");
    } catch (error) {
      response.status(500).send("登出失败");
    }
  });
});

module.exports = router;
