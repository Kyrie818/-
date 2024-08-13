var mariadb = require('mariadb/callback');
var con = require('../../config/DBconfig');
// const { exec } = require('child_process');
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
        let class_range = SearchValues.class_range
        let class_option = SearchValues.class_option
        let type_option = SearchValues.type_option

        //test
        if (class_range == undefined) {
          console.log('!!!!!!!')
          // 動態調整內容(等教師系統開發完成)
          console.log("@@@@@@@!!",class_option,typeof(class_option))
          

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
        } else {
          console.log('#####')
          console.log(class_range)
          // let mysqlbody = `SELECT * FROM pred_question where class=? AND question_type=? AND degree=? AND use_type=? AND class_range IN(?)`
          let mysqlbody = `SELECT question_id,question_type,degree,content,start_time,end_time FROM pred_question where class=? AND use_type=?  AND class_range IN (?)`
          conn.query(mysqlbody, [SearchValues.class_option, SearchValues.type_option, SearchValues.class_range, '練習', SearchValues.range_array], (error, result) => {  // Article撈取所有欄位的值組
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
      } else {
        // 將陣列轉換為字串
        const studentAnswersString = insertValues.student_anwser.join(', ');
        const questionIdsString = insertValues.question_id.join(', ');

        console.log(insertValues);
        conn.query('INSERT INTO student_anwser(class, session_range, degree, student, student_anwser, score, question_id_csv, anwser_date,total_score) values(?,?,?,?,?,?,?,?,?)',
          [insertValues.class, insertValues.session, insertValues.degree, insertValues.student, studentAnswersString, insertValues.score, questionIdsString, insertValues.date, insertValues.total_score,], (error, result) => {
            if (error) {
              console.error('SQL error: ', error); // 寫入資料庫有問題時回傳錯誤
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

const update_practice_table = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        console.log(insertValues);
      }
    })
  })
}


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
const CatchStudentTable = (SearchValues) => {//history顯示的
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
        } else {
          console.log('#####');
          console.log(SearchValues.range_array);
          let mysqlbody = `SELECT question_id,question_type,degree,content,anwser, \`explain\` FROM pred_question where class=? AND question_type=? AND use_type=? AND class_range IN(?)`
          conn.query(mysqlbody, [SearchValues.class_option, '選擇題', '練習', SearchValues.range_array], (error, result) => {  // Article撈取所有欄位的值組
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

            
            ////pythonProcess prod version
            // const pythonProcess = exec('/usr/src/app/venv/bin/python gpt.py', (error, stdout, stderr) => {
            //   if (error) {
            //     console.error(`exec error: ${error}`);
            //     return;
            //   }
            //   console.log(`Python output: ${stdout}`);
            // }); // 替换 'your_script.py', 'arg1', 'arg2' 为实际的 Python 脚本路径和参数

            ////pythonProcess dev version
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
      }
      else {
        let degree = SearchValues.degree
        console.log(SearchValues, degree)
        //test

        let mysqlbody = `SELECT * FROM gpt_judge where class=? AND session_range=? AND student=?`
        conn.query(
          mysqlbody,
          [SearchValues.class_option, SearchValues.type_option, SearchValues.student],
          (error, result) => {  // Article撈取所有欄位的值組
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



// 辰翰 8/4 獲取question_lib所有資料
const GetAllQuestion = () => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connectionError, conn) => {
          if(connectionError) {
            reject(connectionError);
          }
          else {

            let mysqlbody = `
              SELECT
                question_lib.question_id,
                class_lib.class_name,
                question_lib.question_type, 
                concept_lib.concept_name,
                question_lib.degree,
                question_lib.content,
                choiceQuestion_ops.option1,
                choiceQuestion_ops.option2,
                choiceQuestion_ops.option3,
                choiceQuestion_ops.option4,
                question_lib.answer,
                choiceQuestion_ops.answer_explain
              FROM 
                  question_lib
              JOIN 
                  class_lib ON question_lib.class_id = class_lib.class_id
              JOIN 
                  concept_lib ON question_lib.concept_id = concept_lib.concept_id
              JOIN 
                  choicequestion_ops ON question_lib.question_id= choicequestion_ops.question_id;`

            conn.query(
              mysqlbody,
              (error, result) => {
                if(error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                }
                else {
                  console.log('SQL成功!!!!!!!!!!!!');

                  result = result.map(
                    ( { option1, option2, option3, option4, ...rest } ) => (
                      {
                        ...rest,
                        options: `A. ${option1}\nB. ${option2}\nC. ${option3}\nD. ${option4}`
                      }
                    )
                  );









                  resolve(result);
                }
                conn.release();
              }
            );

          }
        }
      );
    }
  );
}

// 辰翰 8/11 獲取concept_lib所有資料
const GetAllConcept = () => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if(connError) {
            reject(connError);
          }
          else {
            let mysqlbody = `SELECT * FROM concept_lib`
            conn.query (
              mysqlbody,
              (error, result) => {
                if(error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                }
                else {
                  console.log('SQL成功!!!!!!!!!!!!');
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

// 辰翰 8/13 新增概念
const addConcept = (inputValues) => {

  const concept_name = inputValues.concept_name;
  console.log(concept_name);
  console.log("OH MY PCCCCC!!!!");

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if(connError) {
            reject(connError);
          }
          else {
            let mysqlbody = `INSERT INTO concept_lib (concept_name) VALUES ('${concept_name}');`
            conn.query (
              mysqlbody,
              (error, result) => {
                if(error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                }
                else {
                  console.log('SQL成功喔!!!!!!!!!!!!');
                  console.log('結果為:' + result);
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

// 辰翰 8/13 刪除概念
const removeConcept = (inputValues) => {

  const concept_id = inputValues.concept_id;
  console.log('刪除: ' + concept_id);
  console.log("OH MY CONCEPT!!!!");

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if(connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `DELETE FROM concept_lib WHERE concept_id = ${concept_id};`
            console.log(mysqlbody);

            conn.query (
              mysqlbody,
              (error, result) => {
                if(error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                }
                else {
                  console.log('SQL成功嗎!!!!!!!!!!!!');
                  console.log('結果為:' + result);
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

// 辰翰 8/13 修改概念
const modifyConcept = (inputValues) => {

  console.log(inputValues);

  const concept_id = inputValues.concept_id;
  const concept_name = inputValues.concept_name;

  console.log('修改: ' + concept_id);
  console.log("OH MY CONCEPT!?");

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if(connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `UPDATE concept_lib SET concept_name = '${concept_name}' WHERE concept_id = ${concept_id};`
            console.log(mysqlbody);

            conn.query (
              mysqlbody,
              (error, result) => {
                if(error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                }
                else {
                  console.log('SQL成功嗎!!!!!!!!!!!!');
                  console.log('結果為:' + result);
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


module.exports.GetQuestion = GetQuestion;
module.exports.upload_student_table = upload_student_table;
module.exports.GetStudentTable = GetStudentTable;
module.exports.CatchStudentTable = CatchStudentTable;
module.exports.GetAnswer = GetAnswer;
module.exports.gpt_table = gpt_table;
module.exports.GetGptJudge = GetGptJudge;



// 辰翰 8/4
module.exports.GetAllQuestion = GetAllQuestion;
// 辰翰 8/11
module.exports.GetAllConcept = GetAllConcept;
// 辰翰 8/13
module.exports.addConcept = addConcept;
// 辰翰 8/13
module.exports.removeConcept = removeConcept;
// 辰翰 8/13
module.exports.modifyConcept = modifyConcept;