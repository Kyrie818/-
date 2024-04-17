var mariadb = require('mariadb/callback');
var con = require('../../config/DBconfig');
const { spawn } = require('child_process');

const pool = mariadb.createPool({
  port: con.port, // 連接阜號
  host: con.host, // 主機名稱 
  user: con.user, // 用戶名稱
  password: con.password, // 資料庫密碼
  database: con.database, // 資料庫名稱
  connectionLimit: con.connectionLimit //連線池限制
});

/*  Article GET 取得  */
const GetQuestion = (SearchValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else {
        let degree = SearchValues.degree
        let class_option = SearchValues.class_option
        let type_option = SearchValues.type_option

        //test
        if (degree == undefined) {
          console.log('!!!!!!!')
          // 動態調整內容(等教師系統開發完成)
          console.log("@@@@@@@!!",class_option,typeof(class_option))
          if (class_option == 'CV') {
            console.log('DSsadasd')
            class_option = '電腦視覺'
          }

          if (type_option == 'week1') {
            type_option = 'session1'
          } else if(type_option == 'week2'){
            SearchValues.type_option = 'session2'
          }
          console.log("@@@@@@@@@%%",class_option)
          let mysqlbody = `SELECT question_id,question_type,degree,content,start_time,end_time FROM pred_question where class=? AND use_type=?`
          conn.query(mysqlbody, [class_option, type_option], (error, result) => {  // Article撈取所有欄位的值組
            console.log(result)
            if (error) {
              console.error('SQL error: ', error);
              reject(error); // 寫入資料庫有問題時回傳錯誤
            } else {
              console.log(result,typeof(result))
              resolve(result); // 撈取成功回傳 JSON 資料
              console.log("搜尋")
            }
            conn.release();
          }
          );
          //pred
        } else if (degree == '容易' || degree == '一般' || degree == '困難') {
          console.log('#####')
          let mysqlbody = `SELECT * FROM pred_question where class=? AND question_type=? AND degree=? AND use_type=? AND class_range IN(?)`
          conn.query(mysqlbody, [SearchValues.class_option, SearchValues.type_option, SearchValues.degree, '練習', SearchValues.range_array], (error, result) => {  // Article撈取所有欄位的值組
            console.log(result)
            if (error) {
              console.error('SQL error: ', error);
              reject(error); // 寫入資料庫有問題時回傳錯誤
            } else {
              resolve(result); // 撈取成功回傳 JSON 資料
              console.log("搜尋")
            }
            conn.release();
          }
          );
        }



      }
    });
  });
};
/* POST 關鍵字 */
const upload_student_table = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else { // Article資料表修改指定id一筆資料
        console.log(insertValues)
        conn.query('INSERT INTO student_anwser(class,session_range,degree,student,student_anwser,score,question_id_csv,anwser_date) values(?,?,?,?,?,?,?,?)',
          [insertValues.class, insertValues.session, insertValues.degree, insertValues.student, insertValues.student_anwser, insertValues.score, insertValues.question_id, insertValues.date], (error, result) => {
            if (error) {
              console.error('SQL error: ', error);// 寫入資料庫有問題時回傳錯誤
              reject(error);
            } else {
              resolve(result);
            }
            conn.release();
          });
      }
    });
  });
};

/*  Article GET 取得  */
const GetStudentTable = (SearchValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else {
        let degree = SearchValues.degree
        console.log(SearchValues, degree)
        //test

        let mysqlbody = `SELECT * FROM student_anwser where class=? AND session_range=? AND student=?`
        conn.query(mysqlbody, [SearchValues.class_option, SearchValues.type_option, SearchValues.student], (error, result) => {  // Article撈取所有欄位的值組
          console.log(result)
          if (error) {
            console.error('SQL error: ', error);
            reject(error); // 寫入資料庫有問題時回傳錯誤
          } else {
            resolve(result); // 撈取成功回傳 JSON 資料
            console.log("搜尋")
          }
          conn.release();
        }
        );




      }
    });
  });
};
/*  Article GET 取得  */
const CatchStudentTable = (SearchValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else {
        // let degree = SearchValues.degree
        // console.log(SearchValues,degree)
        //test

        let mysqlbody = `SELECT * FROM student_anwser WHERE student=?`
        conn.query(mysqlbody, [SearchValues.student], (error, result) => {  // Article撈取所有欄位的值組
          console.log(result)
          if (error) {
            console.error('SQL error: ', error);
            reject(error); // 寫入資料庫有問題時回傳錯誤
          } else {
            resolve(result); // 撈取成功回傳 JSON 資料
            console.log("搜尋")
          }
          conn.release();
        }
        );




      }
    });
  });
};
const GetAnswer = (SearchValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else {
        let degree = SearchValues.degree
        let class_option = SearchValues.class_option
        let type_option = SearchValues.type_option

        //test
        if (degree == undefined) {
          console.log('!!!!!!!')
          // 動態調整內容(等教師系統開發完成)
          console.log("@@@@@@@!!",class_option,typeof(class_option))
          if (class_option == 'CV') {
            console.log('DSsadasd')
            class_option = '電腦視覺'
          }

          if (type_option == 'week1') {
            type_option = 'session1'
          } else if(type_option == 'week2'){
            SearchValues.type_option = 'session2'
          }
          console.log("@@@@@@@@@%%",class_option)
          let mysqlbody = `SELECT question_id,question_type,degree,content,anwser, \`explain\` FROM pred_question where class=? AND use_type=?`
          conn.query(mysqlbody, [class_option, type_option], (error, result) => {  // Article撈取所有欄位的值組
            console.log(result)
            if (error) {
              console.error('SQL error: ', error);
              reject(error); // 寫入資料庫有問題時回傳錯誤
            } else {
              console.log(result,typeof(result))
              resolve(result); // 撈取成功回傳 JSON 資料
              console.log("搜尋")
            }
            conn.release();
          }
          );
          //pred
        } else if (degree == '容易' || degree == '一般' || degree == '困難') {
          console.log('#####')
          let mysqlbody = `SELECT * FROM pred_question where class=? AND question_type=? AND degree=? AND use_type=? AND class_range IN(?)`
          conn.query(mysqlbody, [SearchValues.class_option, SearchValues.type_option, SearchValues.degree, '練習', SearchValues.range_array], (error, result) => {  // Article撈取所有欄位的值組
            console.log(result)
            if (error) {
              console.error('SQL error: ', error);
              reject(error); // 寫入資料庫有問題時回傳錯誤
            } else {
              resolve(result); // 撈取成功回傳 JSON 資料
              console.log("搜尋")
            }
            conn.release();
          }
          );
        }
      }
    });
  });
};
/* POST 簡答題 */
const gpt_table = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else { // Article資料表修改指定id一筆資料
        console.log(insertValues,'asdasdads','@#@##@')
        // let short_anwser = insertValues.short_anwser_question

        // insertValues['short_anwser_request_array[]'] = [insertValues['short_anwser_request_array[]']];
        let short_answer_request_string = insertValues['short_anwser_request_array'].join(',');
        //此行以上的join寫法是舊版的以下的join寫法是vue的
        // let short_answer_request_string = insertValues['short_anwser_request_array[]'].value.join(',');
        // console.log(short_answer_request_string,'#@$@@$$@@@@@@@@@@@@@@@@@@@@@@@@@@')
        // insertValues['short_question_arr[]'] = [insertValues['short_question_arr[]']];
        let short_question_request_string = insertValues['short_question_arr'].join(',');
        // console.log(short_question_request_string,'#@$@$@$@@@@@@@@@@@@@@@@@@@@@@@@@@')
        conn.query('INSERT INTO gpt_judge(class,session_range,student,short_question,short_anwser_question) values(?,?,?,?,?)', 
        [insertValues.class,insertValues.session,insertValues.student,short_question_request_string,short_answer_request_string], (error, result) => {
          if (error) {
            console.error('SQL error: ', error);// 寫入資料庫有問題時回傳錯誤
            reject(error);
          } else  {
            // SQL 插入成功，现在执行 Python 脚本
            const pythonProcess = spawn('python', ['gpt.py']); // 替换 'your_script.py', 'arg1', 'arg2' 为实际的 Python 脚本路径和参数
            // let gpt_id 
            pythonProcess.stdout.on('data', (data) => {
              console.log(`stdout: ${data}`);
              resolve(data)
              // gpt_id = data
            });

            pythonProcess.stderr.on('data', (data) => {
              console.error(`stderr: ${data}`);
            });

            pythonProcess.on('close', (code) => {
              console.log(`子进程退出，退出码 ${code}`);
              conn.release(); // Python 脚本执行完成，释放数据库连接
              if (code === 0) {
                console.log(code)
                // resolve(result); // 如果 Python 脚本成功执行，解析 Promise
              } else {
                reject(new Error(`Python 脚本执行失败，退出码 ${code}`)); // 如果 Python 脚本执行失败，拒绝 Promise
              }
            });
          }
          conn.release();
        });
      }
    });
  });
};

// 新增table_state
/* POST state */
// const post_table_state = (insertValues) => {
//   return new Promise((resolve, reject) => {
//     pool.getConnection((connectionError, conn) => { // 資料庫連線
//       if (connectionError) {
//         reject(connectionError); // 若連線有問題回傳錯誤
//       } else { // Article資料表修改指定id一筆資料
//         console.log(insertValues)
//         conn.query('INSERT INTO student_state(class,type,student_id,ask_state,carry_out_state) values(?,?,?,?,?)', 
//         [insertValues.class,insertValues.type,insertValues.student_id,insertValues.ask_state,insertValues.carry_out_state], (error, result) => {
//           if (error) {
//             console.error('SQL error: ', error);// 寫入資料庫有問題時回傳錯誤
//             reject(error);
//           } else  {
//             resolve(data);
//           }
//           conn.release();
//         });
//       }
//     });
//   });
// };
module.exports.GetQuestion = GetQuestion;
module.exports.upload_student_table = upload_student_table;
module.exports.GetStudentTable = GetStudentTable;
module.exports.CatchStudentTable = CatchStudentTable;
module.exports.GetAnswer = GetAnswer;
module.exports.gpt_table = gpt_table;
// module.exports.post_table_state = post_table_state;