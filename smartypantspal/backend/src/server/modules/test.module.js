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



//取得測驗的開始和結束的時間
const GetTestTime = (SearchValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let class_id = SearchValues.class_id;
        let week = SearchValues.week;
        let sql = 'SELECT start_time, end_time FROM exam_lib JOIN class_lib on exam_lib.class_id = class_lib.class_id WHERE week in (?) AND exam_lib.class_id = ?';
        conn.query(sql, [week, class_id], (result, error) => {
          if(error){
            reject(error);
          }
          else{
            if(result && result.length > 0){
              resolve(result);
            }
            else{
              reject('exam_lib error');
              console.log('exam_lib error');
            }
            conn.release();
          }
        });
      }
    });
  });
}





//抓取符合條件的題目id
const GetQuestionId = (exam_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } 
      else {
        let sql = 'SELECT DISTINCT question_id FROM test_question WHERE exam_id = ?';
        conn.query(sql, exam_id, (error, result) => {
          if(error){
            console.log(error);
            reject(error);
          }
          else{
            resolve(result);
          }
          conn.release();
        })

      }
    });
  });
};



//取得題目的所有資訊
const GetQuestionDetail = (question_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        console.log(connectionError);
        reject(connectionError);
      }
      else{
        let sql = 'SELECT question_id, content, question_type, degree FROM question_lib WHERE question_id in (?)';
        conn.query(sql, [question_id], async(error, result) => {
          if(error){
            console.log(error);
            reject(error);
          }
          else{
            let allQuestion = [];
            if(result && result.length > 0){
              // console.log(result.length);
              for (let i = 0; i < result.length; i++){
                let questionInfo = new Object();
                questionInfo.question_id = result[i].question_id;
                questionInfo.question_type = result[i].question_type;
                questionInfo.degree = result[i].degree;
                // questionInfo.start_time = start_time;
                // questionInfo.end_time = end_time;
                questionInfo.content = result[i].content;
                // console.log(questionInfo.content);
                if(result[i].question_type == "選擇題"){
                  let options = await new Promise((resolve, reject) => {
                    sql = 'SELECT option1, option2, option3, option4 FROM choicequestion_detail where question_id = ?';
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
                  questionInfo.option1 = options[0].option1;
                  questionInfo.option2 = options[0].option2;
                  questionInfo.option3 = options[0].option3;
                  questionInfo.option4 = options[0].option4;
                }
                allQuestion[i] = questionInfo;
                // currentIndex++;
                // console.log(i);
              }
            }
            // console.log(allQuestion);
            resolve(allQuestion);
          }
          conn.release();
        });
      }
    });
  });
}



// 上傳學生該次測驗的答案
const UploadTestAnswer = (question_id, student_anwser, answer_time, test_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        sql = "insert into test_answer(question_id, student_answer, answer_time, test_id) values(?, ?, ?, ?)";
        conn.query(sql, [question_id, student_anwser, answer_time, test_id], (error, result) => {
          if(error){
            reject(error);
          }
          else{
            console.log("success");
            resolve(result);
          }
          conn.release();
        });
      }
    });
  });
}



//取得題目的答案
const GetAnswer = (SearchValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { 
      if (connectionError) {
        reject(connectionError);
      } 
      else {
        let practice_id = SearchValues.practice_id;
        // console.log('253', practice_id);
        let question_id = SearchValues.question_id;
        // console.log('255', question_id);
        let sql = 'SELECT question_id, question_type, answer FROM question_lib WHERE question_id in (?)';
        conn.query(sql, [question_id], async(error, result) => {
          if(error){
            reject(error);
          }
          else{
            let answerInfo;
            if(result && result.length > 0){
              // console.log(result);
              answerInfo = await Promise.all(result.map((question) => {
                return new Promise((resolve, reject) => {
                  if(question.question_type === '選擇題'){
                    let index = question.answer.charCodeAt(0) - 64;
                    index = 'option' + index;
                    // console.log('269', index);
                    sql = `SELECT ${index}, answer_explain FROM choicequestion_detail WHERE question_id = ?`;
                    conn.query(sql, question.question_id, (error, result) => {
                      if(error){
                        reject(error);
                      }
                      else{
                        // console.log('276', result);
                        question.answer = result[0][`${index}`];
                        question.explain = result[0].answer_explain;
                        // console.log(question.answer);
                        // console.log(question.explain);
                      }
                      resolve(question);
                    });
                  }
                  else if(question.question_type === '簡答題'){
                    // console.log('ru03297w')
                    // console.log('286', question_id)
                    let sql = 'SELECT answer FROM question_lib where question_lib.question_id = ?';
                    conn.query(sql, [question.question_id], (error, result) => {
                      if(error){
                        reject(error);
                      }
                      else{
                        // console.log('292', result);
                        if(result != null && result.length > 0){
                          question.answer = result[0].answer;
                        }
                      }
                      resolve(question);
                    })
                  }
                });
              }));
              // console.log('302', answerInfo)
              resolve(answerInfo);
            }
            conn.release();
          }
        });
      }
    });
  });
};



//取得所有可以練習或測驗的周次
const GetWeek = (class_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let sql = 'SELECT start_time, end_time, week from exam_lib WHERE class_id = ?';
        conn.query(sql, class_id, (error, result) => {
          if(error){
            reject(error);
          }
          else{
            if(result && result.length > 0){
              let date = new Date();
              let quizArray = result.map((item) => {
                console.log(item);
                let quiz = new Object();
                quiz.label = "quiz" + item.week;
                quiz.value = item.week;
                quiz.disabled = (!(date >= item.start_time && date <= item.end_time));
                return quiz;
              });
              resolve(quizArray);
            }
            else{
              resolve('沒有測驗');
            }
          }
          conn.release();
        });
      }
    });
  });
}





//更新練習紀錄
const UpdateTestRecord = (score, test_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      } 
      else{
        let sql = 'UPDATE test_lib SET score = ? WHERE test_id = ?';
        conn.query(sql, [score, test_id], (error, result) => {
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



//儲存測驗紀錄
const UploadTestRecord = (class_id, login_id, date) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let sql = 'INSERT INTO test_lib(class, login_id, test_date) VALUES (?, ?, ?)';
        conn.query(sql, [class_id, login_id, date], (error, result) => {
          if(error){
            console.log(error);
            reject(error);
          }
          else{
            resolve(result.insertId);
          }
          conn.release();
        })
      }
    });
  });
}



// 儲存測驗的範圍周次
const UploadTestWeek = (placeholders, weekItems) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let sql = 'INSERT INTO test_week(test_id, week) VALUES';
        conn.query(sql + placeholders, weekItems.flat(), (error, result) => {
          if (error) {
            console.log(error);
            reject(error);
          } 
          else {
            console.log('446', result);
            if(result.affectedRows > 0){
              console.log('insert successful');
              resolve('insert successful');
            }
            else{
              console.log('insert successful');
              reject('insert fail');
            }
          }
          conn.release();  
        });
      }
    })
  })
}



//取得學生的所有測驗紀錄  
const GetTestRecord = (login_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let sql = 'SELECT test_lib.test_id, class_name, score, test_date, week FROM test_lib \
                   JOIN exam_lib ON test_lib.exam_id = exam_lib.exam_id \
                   JOIN class_lib ON test_lib.class = class_lib.class_id \
                   WHERE login_id = ?';
        conn.query(sql, login_id, (error, result) => {
          if(error){
            console.log(error);
            reject(error);
          }
          else{
            console.log(result)
            if(result && result.length > 0){
              console.log(result);
              resolve(result);
            }
            else{
              resolve('沒有紀錄');
            }
          }
          conn.release();
        });
      }
    });
  });
}



//取得該次練習的所有題目id
const GetTestQeuestionId = (exam_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let sql = 'SELECT DISTINCT exam_question_id FROM test_lib \
                   JOIN exam_question ON test_lib.exam_id = exam_question.exam_id \
                   WHERE exam_lib.exam_id = ?';
        conn.query(sql, exam_id, (error, result) => {
          if(error){
            reject(error);
          }
          else{
            if(result && result.length > 0){
              resolve(result);
            }
            else{
              resolve('沒有題目');
            }
          }
          conn.release();
        });
      }
    });
  });
}



//上傳當次練習的所有題目id
const UplocadPracticeQuestion = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let insertValue = insertValues.params;
        let practice_id = insertValue.practice_id;
        let questions = insertValue.question_array;
        let placeholders = questions.map(() => '(?, ?)').join(', ');
        let values = questions.map(question => [practice_id, question.question_id]);
        console.log('********************' + values);
        sql = 'INSERT INTO practice_question (practice_id, question_id) VALUES ';
        conn.query(sql + placeholders, values.flat(), (error, result) => {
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



const GetGptRespond = (question_id, test_id) => {
  return new Promise((resolve, reject) => {
    try{
      pool.getConnection((connectionError, conn) => {
        if(connectionError){
          reject(connectionError);
        }
        else{
          let sql = 'SELECT question_id, student_answer, gpt_answer, gpt_explain FROM test_text_answer WHERE test_id = ? AND question_id in (?)';
          conn.query(sql, [test_id, question_id], (error, result) => {
            if(error){
              console.log(error);
              reject(error);
            }
            else{
              if(result && result.length > 0){
                // console.log(result);
                resolve(result);
              }
              else{
                resolve({});
              }
            }
            conn.release();
          })
        }
      })
    }catch(error){
      console.log(error);
      reject(error);
    }
  });
}



const GetStudentRespond = (question_id, test_id) => {
  return new Promise((resolve, reject) => {
    try{
      pool.getConnection((connectionError, conn) => {
        if(connectionError){
          console.log(connectionError);
          reject(connectionError);
        }
        else{
          let sql = 'SELECT question_id, student_answer FROM test_answer WHERE question_id in (?) AND test_id = ?';
          conn.query(sql, [question_id, test_id], (error, result) => {
            if(error){
              reject(error);
            }
            else{
              if(result && result.length > 0){
                resolve(result);
              }
              else{
                resolve();
              }
            }
            conn.release();
          });
        }
      });
    }catch(error){
      console.log(error);
      reject(error);
    }
  });
}








module.exports.GetTestTime = GetTestTime;
module.exports.GetQuestionId = GetQuestionId;
module.exports.GetQuestionDetail = GetQuestionDetail;
module.exports.UploadTestAnswer = UploadTestAnswer;
module.exports.GetAnswer = GetAnswer;
module.exports.GetWeek = GetWeek;
module.exports.UpdateTestRecord = UpdateTestRecord;
module.exports.GetTestRecord = GetTestRecord;
module.exports.UploadTestRecord = UploadTestRecord;
module.exports.UploadTestWeek = UploadTestWeek;
module.exports.GetTestQeuestionId = GetTestQeuestionId;
module.exports.UplocadPracticeQuestion = UplocadPracticeQuestion;
module.exports.GetGptRespond = GetGptRespond;
module.exports.GetStudentRespond = GetStudentRespond;