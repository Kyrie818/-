var mariadb = require('mariadb/callback');
var con = require('../../config/DBconfig');
// const { exec } = require('child_process');
const { spawn } = require('child_process');
const { readlink } = require('fs');
const { resolve } = require('path');
const pool = mariadb.createPool({
  port: con.port, // 連接阜號
  host: con.host, // 主機名稱 
  user: con.user, // 用戶名稱
  password: con.password, // 資料庫密碼
  database: con.database, // 資料庫名稱
  connectionLimit: con.connectionLimit //連線池限制
});

/*  8/17   */
const GetQuestion = (SearchValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } 
      else {
        let class_range = SearchValues.class_range;
        let class_option = SearchValues.class_option;
        let type_option = SearchValues.type_option;
        // let exam_type = SearchValues.exam_type;
        // let week = SearchValues.week;

        class question_info{
          constructor(question_id, question_type, degree, content, start_time, end_time){
            this.question_id = question_id;
            this.question_type = question_type;
            this.degree = degree;
            this.content = content;
            this.start_time = start_time;
            this.end_time = end_time;
          }
        }

        let week = [];
        let exam_type = "";
        if(class_range == undefined){
          //test
          exam_type = "測驗";
          if(type_option.length > 1){
            week[0] = parseInt(type_option.substring(7));
          }
          else{
            week[0] = parseInt(type_option);
          }
        }
        else{
          //practice
          exam_type = "練習";
          for(let i = 0; i < class_range.length; i++){
            console.log(i);
            week_range = class_range[i].substring(1,2);
            switch(week_range){
              case "一":
                week[i] = 1;
                break;
              
              case "二":
                week[i] = 2;
                break;
              
              case "三":
                week[i] = 3;
                break;
  
              case "四":{
                week[i] = 4;
                break;
              }
  
              default:
                week[i] = parseInt(class_range);
                break;
  
            }
          }
        }
        let sql = 'SELECT start_time, end_time FROM exam_lib JOIN class_lib on exam_lib.class_id = class_lib.class_id WHERE class_name = ? AND week in (?) AND exam_type = ?';
          conn.query(sql, [class_option, week, exam_type], (error, result) => {
            if(error){
              reject(error);
            }
            else{
              console.log(result);
              start_time = new Date(result[0].start_time);
              end_time = new Date(result[0].end_time);
            }
            conn.release();
          });
          sql = 'SELECT question_id, content, question_type, degree FROM question_lib JOIN week_concept on question_lib.concept_id = week_concept.concept_id WHERE week in (?) AND exam_type = ?';
          conn.query(sql, [week, exam_type], async (error, result) => {
            if(error){
              reject(error);
            }
            else{
              console.log(result);
              let allQuestion = [];
              for (let i = 0; i < result.length; ++i){
                let info = new question_info();
                info.question_id = result[i].question_id;
                info.question_type = result[i].question_type;
                info.degree = result[i].degree;
                info.start_time = start_time;
                info.end_time = end_time;
                let question_content = result[i].content;
                if(result[i].question_type == "選擇題"){
                  //let content = result[i].content;
                  let options = await new Promise((resolve, reject) => {
                    sql = 'SELECT option1, option2, option3, option4 FROM choicequestion_ops where question_id = ?';
                    conn.query(sql, result[i].question_id, (error, result) => {
                      if(error){
                        reject(error);
                      }
                      else{
                        resolve(result);
                      }
                      conn.release();
                    });
                  });
                  console.log(options);
                  question_content = question_content + ",A." + options[0].option1 + ",B." + options[0].option2 + ",C." + options[0].option3 + ",D." + options[0].option4;
                  console.log(question_content);
                  // info.content = question_content;
                  // allQuestion[i] = info;
                  
                }
                info.content = question_content;
                allQuestion[i] = info;
              }
              console.log("allQuestion: " + allQuestion);
              resolve(allQuestion);
            }
            conn.release();
          });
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
      } 
      else {
        // 將陣列轉換為字串
        console.log(insertValues);
        const studentAnswersString = insertValues.student_anwser.join(', ');
        const questionIdsString = insertValues.question_id.join(', ');
        let week = parseInt(insertValues.session.substring(7));
        console.log(insertValues);
        let sql = 'INSERT INTO test_anwser(class, week, degree, student, student_anwser, question_id_csv, anwser_date, score, total_score) values(?,?,?,?,?,?,?,?,?)';
        conn.query(sql,[insertValues.class, week, insertValues.degree, insertValues.student, studentAnswersString, questionIdsString, insertValues.date, insertValues.score, insertValues.total_score], (error, result) => {
            if (error) {
              console.error('SQL error: ', error); // 寫入資料庫有問題時回傳錯誤
              reject(error);
            } 
            else {
              resolve(result);
            }
            conn.release();
        });
      }
    });
  });
};

const upload_practice_table = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        console.log("????????");
        console.log(insertValues);
        insertValues = insertValues.params;
        let class_option = insertValues.class_option;
        let studentId = insertValues.studentId;
        console.log(class_option);
        let question_id = insertValues.question_id;
        let week ;
        let student_anwser = insertValues.student_answer;
        console.log(student_anwser);
        let answer_time = insertValues.answer_time;
        let answer_date = insertValues.answer_date;
        let sql = 'SELECT week FROM question_lib JOIN week_concept on question_lib.concept_id = week_concept.concept_id WHERE question_id = ?';
        conn.query(sql, question_id, (error, result) => {
          if(error){
            reject(error);
          }
          else{
            week = result[0].week;
            sql = "insert into practice_answer(student, class, week, question_id, student_answer, answer_time, answer_date) values(?, ?, ?, ?, ?, ?, ?)";
            conn.query(sql, [studentId, class_option, week, question_id, student_anwser, answer_time, answer_date], (error, result) => {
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
      }
    });
  });
}


/*  Article GET 取得  */
const GetStudentTable = (SearchValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } 
      else {
        console.log(typeof SearchValues.type_option);
        let degree = SearchValues.degree;
        let week;
        if(SearchValues.type_option.length > 1){
          week = parseInt(SearchValues.type_option.substring(7));
        }
        else{
          week = parseInt(SearchValues.type_option);
        }
        console.log(SearchValues, degree)
        //test

        let mysqlbody = `SELECT * FROM test_anwser where class=? AND week=? AND student=?`
        conn.query(mysqlbody, [SearchValues.class_option, week, SearchValues.student], (error, result) => {  // Article撈取所有欄位的值組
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
const CatchStudentTable = (SearchValues) => {//history顯示的
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else {
        // let degree = SearchValues.degree
        // console.log(SearchValues,degree)
        //test

        let mysqlbody = `SELECT * FROM test_anwser WHERE student=?`
        conn.query(mysqlbody, [SearchValues.student], (error, result) => {  // Article撈取所有欄位的值組
          console.log(result)
          if (error) {
            console.error('SQL error: ', error);
            reject(error); // 寫入資料庫有問題時回傳錯誤
          } 
          else {
            console.log(result[0]);
            //result[0].week = "session" + result[0].week;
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
      } 
      else {
        //let degree = SearchValues.degree
        let class_option = SearchValues.class_option
        let test_range = SearchValues.type_option;
        let practice_range = SearchValues.range_array;
        let questionId = parseInt(SearchValues.questionId); 
        //let week = parseInt(SearchValues.week);
        //let exam_type = SearchValues.exam_type;
        console.log(questionId);

        class answer_info{
          constructor(question_id, question_type, degree, content, answer, explain){
            this.question_id = question_id;
            this.question_type = question_type;
            this.degree = degree;
            this.content = content;
            this.answer = answer,
            this.explain = explain;
          }
        }

        let sql;
        let week = [];
        let exam_type = "";
        if(practice_range == undefined){
        //if(exam_type === '測驗'){
          //test
          exam_type = "測驗";
          sql = 'SELECT question_id, content, question_type, answer, degree FROM question_lib JOIN week_concept on question_lib.concept_id = week_concept.concept_id WHERE week in (?) AND exam_type = ?';
          if(test_range.length > 1){
            week[0] = parseInt(test_range.substring(7));
          }
          else{
            week[0] = parseInt(test_range);
          }
          //sql = 'SELECT question_id, content, question_type, answer, degree FROM question_lib JOIN week_concept on question_lib.concept_id = week_concept.concept_id WHERE week in (?) AND exam_type = ?';
          conn.query(sql, [week, exam_type], async (error, result) => {
            if(error){
              reject(error);
            }
            else{
              console.log(result);
              let allAanswer = [];
              for (let i = 0; i < result.length; ++i){
                let info = new answer_info();
                info.question_id = result[i].question_id;
                info.question_type = result[i].question_type;
                info.answer = result[i].answer;
                info.degree = result[i].degree;
                let explain = "";
                let question_content = result[i].content;
                if(result[i].question_type == "選擇題"){
                  //let content = result[i].content;
                  let options = await new Promise((resolve, reject) => {
                    sql = 'SELECT option1, option2, option3, option4, answer_explain FROM choicequestion_ops where question_id = ?';
                    conn.query(sql, result[i].question_id, (error, result) => {
                      if(error){
                        reject(error);
                      }
                      else{
                        resolve(result);
                      }
                      conn.release();
                    });
                  });
                  console.log(options);
                  question_content = question_content + ",A." + options[0].option1 + ",B." + options[0].option2 + ",C." + options[0].option3 + ",D." + options[0].option4;
                  console.log(question_content);
                  //info.content = question_content;
                  explain = options[0].answer_explain;
                  //allAanswer[i] = info;
                    
                }
                info.explain = explain;
                info.content = question_content;
                allAanswer[i] = info;
              }
              console.log("allAnswer: " + allAanswer);
              resolve(allAanswer);
            }
            conn.release();
          });
        }
        else{
          //practice
          exam_type = "練習";
          sql = 'SELECT question_id, content, question_type, answer, degree FROM question_lib JOIN week_concept on question_lib.concept_id = week_concept.concept_id WHERE week in (?) AND exam_type = ? AND question_id = ${question_id}';
          for(let i = 0; i < practice_range.length; i++){
            console.log(i);
            week_range = practice_range[i].substring(1,2);
            switch(week_range){
              case "一":
                week[i] = 1;
                break;
              
              case "二":
                week[i] = 2;
                break;
              
              case "三":
                week[i] = 3;
                break;
  
              case "四":{
                week[i] = 4;
                break;
              }
  
              default:
                week[i] = parseInt(class_range);
                break;
            }
          }
          sql = 'SELECT DISTINCT question_id, content, question_type, answer, degree FROM question_lib JOIN week_concept on question_lib.concept_id = week_concept.concept_id WHERE week in (?) AND exam_type = ? AND question_id = ?';
          conn.query(sql, [week, exam_type, questionId], async (error, result) => {
            if(error){
              reject(error);
            }
            else{
              console.log(result);
              let allAanswer = [];
              for (let i = 0; i < result.length; ++i){
                let info = new answer_info();
                info.question_id = result[i].question_id;
                info.question_type = result[i].question_type;
                info.answer = result[i].answer;
                info.degree = result[i].degree;
                let question_content = "";
                if(result[i].question_type == "選擇題"){
                  let content = result[i].content;
                  let options = await new Promise((resolve, reject) => {
                    sql = 'SELECT option1, option2, option3, option4, answer_explain FROM choicequestion_ops where question_id = ?';
                    conn.query(sql, result[i].question_id, (error, result) => {
                      if(error){
                        reject(error);
                      }
                      else{
                        resolve(result);
                      }
                      conn.release();
                    });
                  });
                  console.log(options);
                  question_content = content + ",A." + options[0].option1 + ",B." + options[0].option2 + ",C." + options[0].option3 + ",D." + options[0].option4;
                  console.log(question_content);
                  info.content = question_content;
                  info.explain = options[0].answer_explain;
                  allAanswer[i] = info;
                    
                }
              }
              console.log("allAnswer: " + allAanswer);
              resolve(allAanswer);
            }
            conn.release();
          });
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
        let short_anwser = insertValues.short_anwser_question
        
        // insertValues['short_anwser_request_array[]'] = [insertValues['short_anwser_request_array[]']];
        let short_answer_request_string = insertValues['short_anwser_request_array'].join(',');
        //此行以上的join寫法是舊版的以下的join寫法是vue的
        // let short_answer_request_string = insertValues['short_anwser_request_array[]'].value.join(',');
        console.log(short_answer_request_string,'#@$@@$$@@@@@@@@@@@@@@@@@@@@@@@@@@')

        // insertValues['short_question_arr[]'] = [insertValues['short_question_arr[]']];
        let short_question_request_string = insertValues['short_question_arr'].join(',');
        console.log(short_question_request_string,'#@$@$@$@@@@@@@@@@@@@@@@@@@@@@@@@@')

        conn.query('INSERT INTO gpt_judge(class,session_range,student,short_question,short_anwser_question) values(?,?,?,?,?)', 
        [insertValues.class,insertValues.session,insertValues.student,short_question_request_string,short_answer_request_string], (error, result) => {
          if (error) {
            console.error('SQL error: ', error);// 寫入資料庫有問題時回傳錯誤
            reject(error);
          } else  {
            // SQL 插入成功，现在执行 Python 脚本
            // const pythonProcess = exec('/usr/src/app/venv/bin/python gpt.py', (error, stdout, stderr) => {
            //   if (error) {
            //     console.error(`exec error: ${error}`);
            //     return;
            //   }
            //   console.log(`Python output: ${stdout}`);
            // }); // 替换 'your_script.py', 'arg1', 'arg2' 为实际的 Python 脚本路径和参数

            const pythonProcess = spawn('python', ['gpt.py']);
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
              console.log(`subprocess exited with exit code ${code}`);
              conn.release(); // Python 脚本执行完成，释放数据库连接
              if (code === 0) {
                // let mysqlbody = `SELECT * FROM gpt_judge where gpt_id = ?`
                // conn.query(mysqlbody,[gpt_id], (error, result) => {  // Article撈取所有欄位的值組
                //   console.log(result)
                //   if (error) {
                //     console.error('SQL error: ', error);
                //     reject(error); // 寫入資料庫有問題時回傳錯誤
                //   } else {
                //     resolve(result); // 撈取成功回傳 JSON 資料
                //     console.log("搜尋")
                //   }
                //   conn.release();
                // }
                // );
                // resolve(result); 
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

/*  Article GET 取得  */
const GetGptJudge = (SearchValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else {
        let degree = SearchValues.degree
        console.log(SearchValues, degree)
        //test

        let week = "session" + SearchValues.type_option;
        let mysqlbody = `SELECT * FROM gpt_judge where class=? AND session_range=? AND student=?`
        conn.query(mysqlbody, [SearchValues.class_option, week, SearchValues.student], (error, result) => {  // Article撈取所有欄位的值組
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






module.exports.GetQuestion = GetQuestion;
module.exports.upload_student_table = upload_student_table;
module.exports.GetStudentTable = GetStudentTable;
module.exports.CatchStudentTable = CatchStudentTable;
module.exports.GetAnswer = GetAnswer;
module.exports.gpt_table = gpt_table;
module.exports.GetGptJudge = GetGptJudge;
module.exports.upload_practice_table = upload_practice_table;