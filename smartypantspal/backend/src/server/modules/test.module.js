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






//抓取符合條件的題目id
const GetQuestionId = (exam_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } 
      else {
        let sql = 'SELECT DISTINCT question_id FROM exam_question WHERE exam_id in (?)';
        conn.query(sql, exam_id, (error, result) => {
          if(error){
            console.log(error);
            reject(error);
          }
          else{
            let allQuestionId = result.map((question) => {
              return question.question_id;
            })
            resolve(allQuestionId);
          }
          conn.release();
        })

      }
    });
  });
};





// 上傳學生選擇題答案
const UploadTestRadioAnswer = (question_id, student_anwser, answer_time, test_id) => {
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



//上傳學生簡答題答案
const UploadTestTextAnswer = (answerInfo, test_id, answer_time) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        sql = "insert into test_text_answer(question_id, student_answer, gpt_answer, gpt_explain, answer_time, test_id) values(?, ?, ?, ?, ?, ?)";
        conn.query(sql, [answerInfo.question_id, answerInfo.student_answer, answerInfo.gpt_answer, answerInfo.gpt_explain, answer_time, test_id], (error, result) => {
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




//取得所有可以測驗的周次 
const GetWeek = (class_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let sql = 'SELECT exam_id, start_time, end_time, week from exam_lib WHERE class_id = ?';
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
                quiz.label = "week" + item.week;
                quiz.value = item.exam_id;
                let start_time = new Date(Number(item.start_time));
                let end_time = new Date(Number(item.end_time));
                quiz.disabled = (!(date >= start_time && date <= end_time));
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





//更新測驗紀錄分數 
const UpdateTestRecord = (test_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      } 
      else{
        let sql = `UPDATE test_lib SET score = CONCAT(SUBSTRING_INDEX(score, '/', 1) + 1, '/', SUBSTRING_INDEX(score, '/', -1)) WHERE test_id = ?`;
        conn.query(sql, [test_id], (error, result) => {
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



// 刪除測驗紀錄
const DeleteTestRecord = (test_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let sql = 'DELETE FROM test_lib WHERE test_id = ?';
        conn.query(sql, test_id, (error, result) => {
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
}



//儲存測驗紀錄 
const UploadTestRecord = (class_id, login_id, date, exam_id, score) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let sql = 'INSERT INTO test_lib(class, login_id, test_date, exam_id, score) VALUES (?, ?, ?, ?, ?)';
        conn.query(sql, [class_id, login_id, date, exam_id, score], (error, result) => {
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
            resolve(result);
          }
          conn.release();
        });
      }
    });
  });
}




//取得單一測驗紀錄
const GetSingleTestRecord = (login_id, class_id, exam_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let sql = 'SELECT test_id FROM test_lib \
                   WHERE login_id = ? AND class = ? AND exam_id = ?';
        conn.query(sql, [login_id, class_id, exam_id], (error, result) => {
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



//取得該次練習的所有題目id 
const GetTestQeuestionId = (exam_id) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => {
      if(connectionError){
        reject(connectionError);
      }
      else{
        let sql = 'SELECT DISTINCT question_id FROM test_lib \
                   JOIN exam_question ON test_lib.exam_id = exam_question.exam_id \
                   WHERE test_lib.test_id = ?';
        conn.query(sql, exam_id, (error, result) => {
          if(error){
            reject(error);
          }
          else{
            console.log(result);
            let allQuestionId = result.map((question) => {
              return question.question_id;
            });
            resolve(allQuestionId);
          }
          conn.release();
        });
      }
    });
  });
}




//取得學生簡答題批改結果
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
                console.log(result);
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




//取得學生選擇題答案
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
                resolve({});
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








module.exports.GetQuestionId = GetQuestionId;
module.exports.UploadTestRadioAnswer = UploadTestRadioAnswer;
module.exports.UploadTestTextAnswer = UploadTestTextAnswer;
module.exports.GetWeek = GetWeek;
module.exports.UpdateTestRecord = UpdateTestRecord;
module.exports.GetTestRecord = GetTestRecord;
module.exports.GetSingleTestRecord = GetSingleTestRecord;
module.exports.UploadTestRecord = UploadTestRecord;
module.exports.GetTestQeuestionId = GetTestQeuestionId;
module.exports.GetGptRespond = GetGptRespond;
module.exports.GetStudentRespond = GetStudentRespond;
module.exports.DeleteTestRecord = DeleteTestRecord;