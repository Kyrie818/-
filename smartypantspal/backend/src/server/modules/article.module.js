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
            console.log("資料庫錯誤了!\n錯誤內容: ");
            console.log(connectionError);
            reject(connectionError);
          }
          else {

            let result_array = {
              choiceQues_array: [],
              shortAnsQues_array: []
            }

            let remainingQueries = 2;

            const check_queryFinished = () => {

              remainingQueries--;

              // 兩個SQL請求做完後才能呼叫resolve
              if(remainingQueries == 0) {
                // console.log(result_array);
                resolve(result_array);
                conn.release();
              }

            }
            
            // 獲取所有選擇題內容
            let mysqlbody = 
              `
                SELECT
                  question_lib.question_id,
                  question_lib.exam_type,
                  question_lib.question_type, 
                  concept_lib.concept_name,
                  question_lib.degree,
                  question_lib.content,
                  choiceQuestion_detail.option1,
                  choiceQuestion_detail.option2,
                  choiceQuestion_detail.option3,
                  choiceQuestion_detail.option4,
                  question_lib.answer,
                  choiceQuestion_detail.answer_explain
                FROM 
                  question_lib
                JOIN 
                  concept_lib ON question_lib.concept_id = concept_lib.concept_id
                JOIN 
                  choicequestion_detail ON question_lib.question_id= choicequestion_detail.question_id
                WHERE
                  question_lib.question_type = '選擇題';
              `
            
            conn.query(
              mysqlbody,
              (error, result) => {
                if(error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!\n錯誤內容: ', error);
                  reject(error);
                  conn.release();
                }
                else {
                  
                  // 把4個option合成一個字串(options)
                  result = result.map(
                    ( { option1, option2, option3, option4, ...rest } ) => (
                      {
                        ...rest,
                        options: `A. ${option1}\nB. ${option2}\nC. ${option3}\nD. ${option4}`
                      }
                    )
                  );

                  result_array.choiceQues_array = result;
                  check_queryFinished();

                }
              }
            );

            // 獲取所有簡答題內容
            mysqlbody = 
              `
                SELECT
                  question_lib.question_id,
                  question_lib.exam_type,
                  question_lib.question_type, 
                  concept_lib.concept_name,
                  question_lib.degree,
                  question_lib.content
                FROM 
                  question_lib
                JOIN 
                  concept_lib ON question_lib.concept_id = concept_lib.concept_id
                WHERE
                  question_lib.question_type = '簡答題';
              `

            conn.query(
              mysqlbody,
              (error, result) => {
                if(error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                  conn.release();
                }
                else {
                  result_array.shortAnsQues_array = result;
                  check_queryFinished();
                }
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

// 辰翰 8/13 刪除概念(連帶相關的題目一起刪除)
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

// 辰翰 8/16 新增題目
const addQuestion = (inputValues) => {

  const question_type = inputValues.question_type;
  const exam_type = inputValues.exam_type;
  const degree = inputValues.degree;
  const content = inputValues.content;
  const option1 = inputValues.option1;
  const option2 = inputValues.option2;
  const option3 = inputValues.option3;
  const option4 = inputValues.option4;
  const answer = inputValues.answer;
  const explain = inputValues.explain;

  let concept_id;

  if(inputValues.concept_id) {
    concept_id = inputValues.concept_id;
  }
  else {
    concept_id = 1; // default
  }

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if(connError) {
            reject(connError);
          }
          else {

            console.log("選擇題有嬤??");
            
            if(question_type == '選擇題') {

              conn.beginTransaction(
                err => {
                  if(err) {
                    reject(err);
                  }
                  else {

                    let mysqlbody = 
                      `
                        INSERT INTO question_lib (question_type, exam_type, degree, concept_id, content, answer)
                        VALUES ('${question_type}', '${exam_type}', '${degree}', '${concept_id}', '${content}', '${answer}');
                      `
                    conn.query (
                      mysqlbody,
                      (error, result) => {
                        if(error) {
                          console.log('幹SQL錯誤！', error);
                          reject(error);
                        }
                        else {

                          const lastQuestionId = result.insertId;

                          mysqlbody = 
                          `
                            INSERT INTO choicequestion_detail (option1, option2, option3, option4, answer_explain, question_id)
                            VALUES ('${option1}', '${option2}', '${option3}', '${option4}', '${explain}', '${lastQuestionId}');
                          `

                          conn.query(
                            mysqlbody, 
                            (error, result) => {

                              if (error) {
                                conn.rollback( // 如果這裡出錯就撤回前一個SQL請求
                                  () => {
                                    reject(error);
                                  }
                                )
                              }

                              else {
                                conn.commit(
                                    (err) => {
                                      if (err) {
                                        conn.rollback(() => {
                                          reject(err);
                                        });
                                      }
                                      else {
                                        console.log('SQL終於成功了喔！');
                                        console.log('結果為:' + result);
                                        resolve(result);
                                      }
                                      conn.release();
                                  }
                                );
                              }

                            }
                          )


                          
                          
                        }
                        
                      }
                    )






                  }
                }
              )

            }
            else if(question_type == '簡答題') {

              console.log('幹簡答題');

              let mysqlbody = 
                `
                  INSERT INTO question_lib (question_type, exam_type, degree, concept_id, content, answer)
                  VALUES ('${question_type}', '${exam_type}', '${degree}', '${concept_id}', '${content}', '${answer}');
                `

              conn.query (
                mysqlbody,
                (error, result) => {
                  if(error) {
                    console.log('幹SQL錯誤！', error);
                    reject(error);
                  }
                  else {
                    console.log('SQL成功喔！');
                    console.log('結果為:' + result);
                    resolve(result);
                  }
                  conn.release();
                }
              )
              
            }
            

          }
        }
      )
    }
  )

}

// 辰翰 8/17 刪除概念(純刪除概念)
const removeConceptOnly = (inputValues) => {

  const concept_id = inputValues.concept_id;
  console.log('純刪除: ' + concept_id);
  console.log("OH MY CONCEPTonly!!!!");

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if(connError) {
            reject(connError);
          }
          else {

            conn.beginTransaction(
              err => {
                if(err) {
                  reject(err);
                }
                else {

                  let mysqlbody = 
                    `
                      UPDATE question_lib
                      SET concept_id = 1
                      WHERE concept_id = ${concept_id};
                    `
                  
                  conn.query (
                    mysqlbody,
                    (error, result) => {
                      if(error) {
                        console.log('幹SQL錯誤！', error);
                        reject(error);
                      }
                      else {

                        mysqlbody = `DELETE FROM concept_lib WHERE concept_id = ${concept_id};`

                        conn.query(
                          mysqlbody, 
                          (error, result) => {

                            if (error) {
                              conn.rollback( // 如果這裡出錯就撤回前一個SQL請求
                                () => {
                                  reject(error);
                                }
                              )
                            }

                            else {
                              conn.commit(
                                  (err) => {
                                    if (err) {
                                      conn.rollback(() => {
                                        reject(err);
                                      });
                                    }
                                    else {
                                      console.log('SQL終於成功了喔！');
                                      console.log('結果為:' + result);
                                      resolve(result);
                                    }
                                    conn.release();
                                }
                              );
                            }

                          }
                        )


                        
                        
                      }
                      
                    }
                  )






                }
              }
            )



            
            

            
            
          }
        }
      )
    }
  )

}

// 辰翰 8/17 刪除題目
const removeQuestion = (inputValues) => {

  const question_id = inputValues.question_id;

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if(connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `DELETE FROM question_lib WHERE question_id = ${question_id};`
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

// 辰翰 8/17 修改題目
const modifyQuestion = (inputValues) => {

  const question_id = inputValues.question_id;
  const question_type = inputValues.question_type;
  const exam_type = inputValues.exam_type;
  const degree = inputValues.degree;
  const content = inputValues.content;
  const option1 = inputValues.option1;
  const option2 = inputValues.option2;
  const option3 = inputValues.option3;
  const option4 = inputValues.option4;
  const answer = inputValues.answer;
  const explain = inputValues.explain;

  let concept_id;

  if(inputValues.concept_id) {
    concept_id = inputValues.concept_id;
  }
  else {
    concept_id = 1; // 未輸入的話就設定為default
  }

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if(connError) {
            reject(connError);
          }
          else {
            
            if(question_type == '選擇題') {

              conn.beginTransaction(
                err => {
                  if(err) {
                    reject(err);
                  }
                  else {

                    let mysqlbody = 
                      `
                        UPDATE
                          question_lib
                        SET 
                          exam_type = '${exam_type}',
                          degree = '${degree}',
                          concept_id = ${concept_id},
                          content = '${content}',
                          answer = '${answer}'
                        WHERE
                          question_id = ${question_id};
                      `

                    conn.query (
                      mysqlbody,
                      (error, result) => {
                        if(error) {
                          console.log('幹SQL錯誤！', error);
                          reject(error);
                        }
                        else {

                          mysqlbody = 
                          `
                            UPDATE
                              choicequestion_detail
                            SET
                              option1 = '${option1}',
                              option2 = '${option2}',
                              option3 = '${option3}',
                              option4 = '${option4}',
                              answer_explain = '${explain}'
                            WHERE
                              question_id = 10;
                          `

                          conn.query(
                            mysqlbody, 
                            (error, result) => {

                              if (error) {
                                conn.rollback( // 如果這裡出錯就撤回前一個SQL請求
                                  () => {
                                    reject(error);
                                  }
                                )
                              }

                              else {
                                conn.commit(
                                    (err) => {
                                      if (err) {
                                        conn.rollback(() => {
                                          reject(err);
                                        });
                                      }
                                      else {
                                        console.log('SQL終於成功了喔！');
                                        console.log('結果為:' + result);
                                        resolve(result);
                                      }
                                      conn.release();
                                  }
                                );
                              }

                            }
                          )

                        }
                        
                      }
                    )

                  }
                }
              )

            }
            else if(question_type == '簡答題') {

              console.log('幹簡答題');

              let mysqlbody = 
                `
                  UPDATE
                    question_lib
                  SET 
                    exam_type = '${exam_type}',
                    degree = '${degree}',
                    concept_id = ${concept_id},
                    content = '${content}',
                    answer = '${answer}'
                  WHERE
                    question_id = ${question_id};
                `

              conn.query (
                mysqlbody,
                (error, result) => {
                  if(error) {
                    console.log('幹SQL錯誤！', error);
                    reject(error);
                  }
                  else {
                    console.log('SQL成功喔！');
                    console.log('結果為:' + result);
                    resolve(result);
                  }
                  conn.release();
                }
              )
              
            }
            

          }
        }
      )
    }
  )

}

// 辰翰 8/18 獲取所有課程
const getAllClass = () => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if(connError) {
            reject(connError);
          }
          else {
            let mysqlbody = `SELECT * FROM class_lib`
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

// 辰翰 8/18 獲取所有週次概念
const getAllWeekConcept = () => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connectionError, conn) => {
          if(connectionError) {
            console.log("資料庫錯誤了!\n錯誤內容: ");
            console.log(connectionError);
            reject(connectionError);
          }
          else {

            let result_class;
            let result_weekConcept;

            let result_array = {result_class, result_weekConcept}

            let remainingQueries = 2;

            const check_queryFinished = () => {

              remainingQueries--;

              // 兩個SQL請求做完後才能呼叫resolve
              if(remainingQueries == 0) {





                let result_final = result_array.result_class.map(
                  (classItem) => {
                    // 對每個課程建立一個18週資料的陣列
                    let weekTable_data = Array.from(
                      { length: 18 },
                      (_, weekIndex) => {
                        return {
                          week: weekIndex + 1,
                          concepts: []
                        };
                      }
                    );
                    
                    // 填入week_concept中的資料
                    result_array.result_weekConcept.forEach(
                      (conceptItem) => {
                        if(conceptItem.class_id === classItem.class_id) {
                          let weekData = weekTable_data[conceptItem.week - 1]; // 找到正確的週次
                          weekData.concepts.push(conceptItem.concept_name);
                        }
                      }
                    );
                  
                    return {
                      class_id: classItem.class_id,
                      class_name: classItem.class_name,
                      weekTable_data: weekTable_data
                    };
                  }
                );
                
                resolve(result_final);
                conn.release();

              }

            }
            
            // 獲取class_lib所有內容
            let mysqlbody = `SELECT * FROM class_lib`
            
            conn.query(
              mysqlbody,
              (error, result) => {
                if(error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!\n錯誤內容: ', error);
                  reject(error);
                  conn.release();
                }
                else {
                  
                  result_array.result_class = result;
                  check_queryFinished();

                }
              }
            );

            // 獲取week_concept所有內容
            mysqlbody = `
              SELECT
                week_concept.week,
                class_lib.class_name,
                class_lib.class_id,
                concept_lib.concept_name
              FROM
                week_concept
              JOIN
                class_lib ON week_concept.class_id = class_lib.class_id
              JOIN
                concept_lib ON week_concept.concept_id = concept_lib.concept_id;`

            conn.query(
              mysqlbody,
              (error, result) => {
                if(error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                  conn.release();
                }
                else {
                  result_array.result_weekConcept = result;
                  check_queryFinished();
                }
              }
            );

            
            
            
            

          }
        }
      );
    }
  );
}

// 辰翰 8/18 修改週次概念
const modifyWeekConcept = (inputValues) => {

  const class_id = inputValues.class_id;
  const week = inputValues.week;
  const concepts = inputValues.concepts;

  console.log(inputValues);
  
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            const handleError = (err) => {
              conn.rollback(
                () => {
                  conn.release();
                  reject(err);
                }
              );
            };

            conn.beginTransaction(
              err => {
                if (err) {
                  handleError(err);
                }
                else {

                  let deleteQuery = `DELETE FROM week_concept WHERE week = ${week} AND class_id = ${class_id}`;

                  conn.query(deleteQuery,
                    (error) => {

                      if (error) {
                        handleError(error);
                      }

                      // 若輸入概念非空
                      else if (concepts && concepts.length > 0) {

                        const insertPromises = concepts.map(

                          concept_id => {

                            return new Promise(

                              (insertResolve, insertReject) => {

                                let insertQuery = `INSERT INTO week_concept (week, class_id, concept_id) VALUES (${week}, ${class_id}, ${concept_id})`;

                                conn.query(insertQuery, (insertError) => {
                                    if (insertError) {
                                      insertReject(insertError);
                                    }
                                    else {
                                      insertResolve();
                                    }
                                  }
                                );

                              }

                            );

                          }
                        );

                        Promise.all(insertPromises)
                          .then(
                            () => {
                              conn.commit(
                                commitError => {
                                  if (commitError) {
                                    handleError(commitError);
                                  }
                                  else {
                                    console.log('SQL成功執行！');
                                    conn.release();
                                    resolve();
                                  }
                                }
                              );
                            }
                          )
                          .catch(handleError);
                        
                      }

                      // 若輸入概念為空，則不做新增，並且commit deleteQuery
                      else {
                        conn.commit(
                          commitError => {
                            if (commitError) {
                              handleError(commitError);
                            }
                            else {
                              console.log('SQL成功執行！');
                              conn.release();
                              resolve();
                            }
                          }
                        );
                      }

                    }
                  );

                }
              }
            );
          }
        }
      );
    }
  );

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
// 辰翰 8/16
module.exports.addQuestion = addQuestion;
// 辰翰 8/17
module.exports.removeConceptOnly = removeConceptOnly;
// 辰翰 8/17
module.exports.removeQuestion = removeQuestion;
// 辰翰 8/17
module.exports.modifyQuestion = modifyQuestion;
// 辰翰 8/18
module.exports.getAllClass = getAllClass;
// 辰翰 8/18
module.exports.getAllWeekConcept = getAllWeekConcept;
// 辰翰 8/18
module.exports.modifyWeekConcept = modifyWeekConcept;