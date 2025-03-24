var mariadb = require('mariadb/callback');
var con = require('../../config/DBconfig');
const { readlink } = require('fs');
const { resolve } = require('path');
// const { exec } = require('child_process'); // product version
const { spawn } = require('child_process'); // dev version
const { log } = require('console');
const { Encrypt, Decrypt } = require('../controllers/crypto.controller');
const pool = mariadb.createPool({
  port: con.port, // 連接阜號
  host: con.host, // 主機名稱 
  user: con.user, // 用戶名稱
  password: con.password, // 資料庫密碼
  database: con.database, // 資料庫名稱
  connectionLimit: con.connectionLimit //連線池限制
});



// 辰翰 8/4 獲取question_lib所有資料
const GetAllQuestion = (isVerified) => {

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connectionError, conn) => {
          if (connectionError) {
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
              if (remainingQueries == 0) {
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
                  GROUP_CONCAT(concept_lib.concept_id ORDER BY concept_lib.concept_id SEPARATOR ', ') AS concept_ids,
                  GROUP_CONCAT(concept_lib.concept_name ORDER BY concept_lib.concept_id SEPARATOR ', ') AS concept_names,
                  question_lib.degree,
                  question_lib.content,
                  choicequestion_detail.option1,
                  choicequestion_detail.option2,
                  choicequestion_detail.option3,
                  choicequestion_detail.option4,
                  question_lib.answer,
                  choicequestion_detail.answer_explain
                FROM 
                  question_lib
                JOIN 
                  question_concept ON question_lib.question_id = question_concept.question_id
                JOIN 
                  concept_lib ON question_concept.concept_id = concept_lib.concept_id
                JOIN 
                  choicequestion_detail ON question_lib.question_id = choicequestion_detail.question_id
                WHERE
                  question_lib.question_type = '選擇題' AND
                  question_lib.isVerified = ${isVerified}
                GROUP BY 
                  question_lib.question_id
                ORDER BY
                  question_lib.question_id;
              `

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!\n錯誤內容: ', error);
                  reject(error);
                  conn.release();
                }
                else {

                  // 把concept_ids與concept_names變成陣列
                  result = result.map(
                    ({ concept_ids, concept_names, ...rest }) => (
                      {
                        ...rest,
                        concept_ids: concept_ids.split(',').map(id => id.trim()), // 將字串轉換為陣列
                        concept_names: concept_names.split(',').map(name => name.trim()) // 將字串轉換為陣列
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
                  GROUP_CONCAT(concept_lib.concept_id ORDER BY concept_lib.concept_id SEPARATOR ', ') AS concept_ids,
                  GROUP_CONCAT(concept_lib.concept_name ORDER BY concept_lib.concept_id SEPARATOR ', ') AS concept_names,
                  question_lib.degree,
                  question_lib.content,
                  question_lib.answer
                FROM 
                  question_lib
                JOIN 
                  question_concept ON question_lib.question_id = question_concept.question_id
                JOIN 
                  concept_lib ON question_concept.concept_id = concept_lib.concept_id
                WHERE
                  question_lib.question_type = '簡答題' AND
                  question_lib.isVerified = ${isVerified}
                GROUP BY 
                  question_lib.question_id
                ORDER BY
                  question_lib.question_id;
              `

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                  conn.release();
                }
                else {

                  // 把concept_ids與concept_names變成陣列
                  result = result.map(
                    ({ concept_ids, concept_names, ...rest }) => (
                      {
                        ...rest,
                        concept_ids: concept_ids.split(',').map(id => id.trim()), // 將字串轉換為陣列
                        concept_names: concept_names.split(',').map(name => name.trim()) // 將字串轉換為陣列
                      }
                    )
                  );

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
          if (connError) {
            reject(connError);
          }
          else {
            let mysqlbody = `
              SELECT
                  concept_lib.concept_id,
                  concept_lib.concept_name,
                  COUNT(question_lib.question_id) AS ques_count
              FROM
                  concept_lib
              LEFT JOIN question_concept
                ON concept_lib.concept_id = question_concept.concept_id
              LEFT JOIN question_lib
                ON question_concept.question_id = question_lib.question_id AND question_lib.isVerified = 1
              GROUP BY
                  concept_lib.concept_id,
                  concept_lib.concept_name;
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

// 辰翰 8/13 新增概念
const addConcept = (concept_name) => {

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {
            let mysqlbody = `INSERT INTO concept_lib (concept_name) VALUES ('${concept_name}');`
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

// 辰翰 8/13 刪除概念(連帶相關的題目一起刪除)
const removeConcept = (inputValues) => {

  const concept_id = inputValues.concept_id;

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `DELETE FROM concept_lib WHERE concept_id = ${concept_id};`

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
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `UPDATE concept_lib SET concept_name = '${concept_name}' WHERE concept_id = ${concept_id};`
            console.log(mysqlbody);

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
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
  const answer = inputValues.answer && inputValues.answer.trim() !== '' ? inputValues.answer : '此題未輸入答案';
  const explain = inputValues.explain && inputValues.explain.trim() !== '' ? inputValues.explain : '此題未輸入解釋';

  let concept_ids = inputValues.concept_ids;

  if (!concept_ids) {
    concept_ids = ['1'];
  }

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            if (question_type == '選擇題') {

              conn.beginTransaction(
                err => {
                  if (err) {
                    reject(err);
                  }
                  else {

                    let mysqlbody =
                      `
                        INSERT INTO question_lib (question_type, exam_type, degree, content, answer)
                        VALUES ('${question_type}', '${exam_type}', '${degree}', '${content}', '${answer}');
                      `
                    conn.query(
                      mysqlbody,
                      (error, result) => {
                        if (error) {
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

                                const insertPromises = concept_ids.map(

                                  concept_id => {

                                    return new Promise(
                                      (insertResolve, insertReject) => {

                                        let insertQuery = `
                                          INSERT INTO question_concept
                                            (question_id, concept_id)
                                          VALUES
                                            (${lastQuestionId}, ${concept_id})`;

                                        conn.query(
                                          insertQuery,
                                          (insertError) => {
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

                                const handleError = (err) => {
                                  conn.rollback(
                                    () => {
                                      conn.release();
                                      reject(err);
                                    }
                                  );
                                };

                                Promise.all(insertPromises)
                                  .then(
                                    () => {
                                      conn.commit(
                                        commitError => {
                                          if (commitError) {
                                            handleError(commitError);
                                          }
                                          else {
                                            console.log('SQL終於成功了喔！');
                                            conn.release();
                                            resolve();
                                          }
                                        }
                                      );
                                    }
                                  )
                                  .catch(handleError);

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
            else if (question_type == '簡答題') {

              conn.beginTransaction(
                err => {
                  if (err) {
                    reject(err);
                  }
                  else {

                    let mysqlbody =
                      `
                        INSERT INTO question_lib
                          (question_type, exam_type, degree, content, answer)
                        VALUES
                          ('${question_type}', '${exam_type}', '${degree}', '${content}', '${answer}');
                      `

                    conn.query(
                      mysqlbody,
                      (error, result) => {
                        if (error) {
                          console.log('幹SQL錯誤！', error);
                          reject(error);
                        }
                        else {

                          const lastQuestionId = result.insertId;

                          const insertPromises = concept_ids.map(

                            concept_id => {

                              return new Promise(
                                (insertResolve, insertReject) => {

                                  let insertQuery = `
                                    INSERT INTO question_concept
                                      (question_id, concept_id)
                                    VALUES
                                      (${lastQuestionId}, ${concept_id})`;

                                  conn.query(
                                    insertQuery,
                                    (insertError) => {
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

                          const handleError = (err) => {
                            conn.rollback(
                              () => {
                                conn.release();
                                reject(err);
                              }
                            );
                          };

                          Promise.all(insertPromises)
                            .then(
                              () => {
                                conn.commit(
                                  commitError => {
                                    if (commitError) {
                                      handleError(commitError);
                                    }
                                    else {
                                      console.log('SQL終於成功了喔！');
                                      conn.release();
                                      resolve();
                                    }
                                  }
                                );
                              }
                            )
                            .catch(handleError);

                        }

                      }
                    )

                  }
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

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            conn.beginTransaction(
              err => {
                if (err) {
                  reject(err);
                }
                else {

                  let mysqlbody =
                    `
                      UPDATE question_lib
                      SET concept_id = 1
                      WHERE concept_id = ${concept_id};
                    `

                  conn.query(
                    mysqlbody,
                    (error, result) => {
                      if (error) {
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

  const selected_ques = inputValues.selected_ques;

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {

          if (connError) {
            reject(connError);
          }
          else {

            const removePromises = selected_ques.map(

              question_id => {

                return new Promise(
                  (addResolve, addReject) => {

                    let mysqlbody = `
                      DELETE FROM
                        question_lib
                      WHERE
                        question_id = ${question_id};`

                    conn.query(
                      mysqlbody,
                      (removeError) => {
                        if (removeError) {
                          addReject(removeError);
                        }
                        else {
                          addResolve();
                        }
                      }
                    )

                  }
                )

              }

            )

            Promise.all(removePromises)
              .then(
                () => {
                  console.log('所選題目刪除成功！')
                  conn.release();
                  resolve();
                }
              )
              .catch(
                (error) => {
                  console.log('錯誤!!!!!!!!!!!!!題目刪除失敗');
                  reject(error);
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
  const answer = inputValues.answer && inputValues.answer.trim() !== '' ? inputValues.answer : '此題未輸入答案';
  const explain = inputValues.explain && inputValues.explain.trim() !== '' ? inputValues.explain : '此題未輸入解釋';

  let concept_ids = inputValues.concept_ids;

  if (!concept_ids) {
    concept_ids = ['1'];
  }

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            if (question_type == '選擇題') {
              conn.beginTransaction(
                err => {
                  if (err) {
                    reject(err);
                  }
                  else {

                    // 寫入question_lib
                    let mysqlbody =
                      `
                        UPDATE
                          question_lib
                        SET 
                          exam_type = '${exam_type}',
                          degree = '${degree}',
                          content = '${content}',
                          answer = '${answer}'
                        WHERE
                          question_id = ${question_id};
                      `

                    conn.query(
                      mysqlbody,
                      (error, result) => {

                        if (error) {
                          console.log('幹SQL錯誤！', error);
                          reject(error);
                        }

                        else {

                          // 寫入選項
                          mysqlbody = `
                              UPDATE
                                choicequestion_detail
                              SET
                                option1 = '${option1}',
                                option2 = '${option2}',
                                option3 = '${option3}',
                                option4 = '${option4}',
                                answer_explain = '${explain}'
                              WHERE
                                question_id = ${question_id};
                            `

                          conn.query(
                            mysqlbody,
                            (error, result) => {

                              if (error) {
                                conn.rollback( // 如果這裡出錯就撤回前一個SQL請求
                                  () => {
                                    console.log('幹SQL錯誤！', error);
                                    reject(error);
                                  }
                                )
                              }

                              else {

                                // 刪除此題所有概念
                                mysqlbody = `
                                    DELETE FROM
                                      question_concept
                                    WHERE
                                      question_id = ${question_id};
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

                                      // 若輸入概念為空，則不做新增，並且commit delete請求
                                      if (concept_ids == ['1']) {
                                        conn.commit(
                                          (err) => {
                                            if (err) {
                                              conn.rollback(
                                                () => {
                                                  reject(err);
                                                }
                                              );
                                            }
                                            else {
                                              console.log('SQL終於成功了喔！');
                                              resolve(result);
                                            }
                                            conn.release();
                                          }
                                        );
                                      }

                                      // 若輸入概念非空
                                      else {

                                        const insertPromises = concept_ids.map(

                                          concept_id => {

                                            return new Promise(
                                              (insertResolve, insertReject) => {

                                                let insertQuery = `
                                                    INSERT INTO question_concept
                                                      (question_id, concept_id)
                                                    VALUES
                                                      (${question_id}, ${concept_id})`;

                                                conn.query(
                                                  insertQuery,
                                                  (insertError) => {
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

                                        const handleError = (err) => {
                                          conn.rollback(
                                            () => {
                                              conn.release();
                                              reject(err);
                                            }
                                          );
                                        };

                                        Promise.all(insertPromises)
                                          .then(
                                            () => {
                                              conn.commit(
                                                commitError => {
                                                  if (commitError) {
                                                    handleError(commitError);
                                                  }
                                                  else {
                                                    console.log('SQL終於成功了喔！');
                                                    conn.release();
                                                    resolve();
                                                  }
                                                }
                                              );
                                            }
                                          )
                                          .catch(handleError);

                                      }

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

            else if (question_type == '簡答題') {

              console.log('幹簡答題');

              conn.beginTransaction(
                err => {

                  if (err) {
                    reject(err);
                  }

                  else {

                    let mysqlbody = `
                      UPDATE
                        question_lib
                      SET 
                        exam_type = '${exam_type}',
                        degree = '${degree}',
                        content = '${content}',
                        answer = '${answer}'
                      WHERE
                        question_id = ${question_id};
                    `

                    conn.query(
                      mysqlbody,
                      (error, result) => {

                        if (error) {
                          console.log('幹SQL錯誤！', error);
                          reject(error);
                        }

                        else {

                          // 刪除此題所有概念
                          mysqlbody = `
                            DELETE FROM
                              question_concept
                            WHERE
                              question_id = ${question_id};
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

                                // 若輸入概念為空，則不做新增，並且commit delete請求
                                if (concept_ids == ['1']) {
                                  conn.commit(
                                    (err) => {
                                      if (err) {
                                        conn.rollback(
                                          () => {
                                            reject(err);
                                          }
                                        );
                                      }
                                      else {
                                        console.log('SQL終於成功了喔！');
                                        resolve(result);
                                      }
                                      conn.release();
                                    }
                                  );
                                }

                                // 若輸入概念非空
                                else {

                                  const insertPromises = concept_ids.map(

                                    concept_id => {

                                      return new Promise(
                                        (insertResolve, insertReject) => {

                                          let insertQuery = `
                                            INSERT INTO question_concept
                                              (question_id, concept_id)
                                            VALUES
                                              (${question_id}, ${concept_id})`;

                                          conn.query(
                                            insertQuery,
                                            (insertError) => {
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

                                  const handleError = (err) => {
                                    conn.rollback(
                                      () => {
                                        conn.release();
                                        reject(err);
                                      }
                                    );
                                  };

                                  Promise.all(insertPromises)
                                    .then(
                                      () => {
                                        conn.commit(
                                          commitError => {
                                            if (commitError) {
                                              handleError(commitError);
                                            }
                                            else {
                                              console.log('SQL終於成功了喔！');
                                              conn.release();
                                              resolve();
                                            }
                                          }
                                        );
                                      }
                                    )
                                    .catch(handleError);

                                }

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
          if (connError) {
            reject(connError);
          }
          else {
            let mysqlbody = `SELECT * FROM class_lib`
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

// 辰翰 8/18 獲取所有週次概念
const getAllWeekConcept = () => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connectionError, conn) => {
          if (connectionError) {
            console.log("資料庫錯誤了!\n錯誤內容: ");
            console.log(connectionError);
            reject(connectionError);
          }
          else {

            let result_class;
            let result_classStudent;

            let result_array = { result_class, result_classStudent }

            let remainingQueries = 2;

            const check_queryFinished = () => {

              remainingQueries--;

              // 兩個SQL請求做完後才能呼叫resolve
              if (remainingQueries == 0) {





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
                    result_array.result_classStudent.forEach(
                      (conceptItem) => {
                        if (conceptItem.class_id === classItem.class_id) {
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
                if (error) {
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
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                  conn.release();
                }
                else {
                  result_array.result_classStudent = result;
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

// 辰翰 8/21 獲取所有學生
const getAllStudent = () => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              SELECT 
                login_id,
                username
              FROM login`

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                }
                else {
                  result.forEach(
                    student => {
                      student.username = Decrypt(student.username); // 解密
                    }
                  );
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

// 辰翰 8/22 獲取所有課程學生
const getAllClassStudent = (inputValues) => {

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connectionError, conn) => {
          if (connectionError) {
            console.log("資料庫錯誤了!\n錯誤內容: ");
            console.log(connectionError);
            reject(connectionError);
          }
          else {

            let result_class;
            let result_classStudent;

            let result_array = { result_class, result_classStudent }

            let remainingQueries = 2;

            const check_queryFinished = () => {

              remainingQueries--;

              if (remainingQueries == 0) {

                const { result_class, result_classStudent } = result_array;

                const result_final = result_class.map(
                  classItem => {

                    // 找到該課程的所有學生 login_id 和 username
                    const students = result_classStudent
                      .filter(student => student.class_id === classItem.class_id)
                      .map(
                        student => (
                          {
                            login_id: student.login_id,
                            username: Decrypt(student.username)
                          }
                        )
                      );

                    // 組裝結果格式
                    return {
                      class_id: classItem.class_id,
                      class_name: classItem.class_name,
                      studentTable_data: students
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
                if (error) {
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

            // 獲取class_student所有內容
            mysqlbody = `
              SELECT
                class_student.class_id,
                class_student.login_id,
                login.username
              FROM
                class_student
              JOIN
                login ON class_student.login_id = login.login_id;`

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                  conn.release();
                }
                else {
                  result_array.result_classStudent = result;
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

// 辰翰 8/23 修改課程學生
const modifyClassStudent = (inputValues) => {

  const class_id = inputValues.class_id;
  const selected_student = inputValues.selected_student;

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

                  let deleteQuery = `DELETE FROM class_student WHERE class_id = ${class_id}`;

                  conn.query(deleteQuery,
                    (error) => {

                      if (error) {
                        handleError(error);
                      }

                      // 若輸入概念非空
                      else if (selected_student && selected_student.length > 0) {

                        const insertPromises = selected_student.map(

                          login_id => {

                            return new Promise(

                              (insertResolve, insertReject) => {

                                let insertQuery = `INSERT INTO class_student (class_id, login_id) VALUES (${class_id}, ${login_id})`;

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

// 辰翰 8/23 透過login_id刪除課程學生
const removeStudentByIdFromClassStudent = (inputValues) => {

  const selected_students = inputValues.selected_students;
  const class_id = inputValues.class_id;

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {

          if (connError) {
            reject(connError);
          }
          else {

            const removePromises = selected_students.map(

              login_id => {

                return new Promise(
                  (addResolve, addReject) => {

                    let mysqlbody = `
                      DELETE FROM
                        class_student
                      WHERE
                        class_id = ${class_id} AND
                        login_id = ${login_id};`

                    conn.query(
                      mysqlbody,
                      (removeError) => {
                        if (removeError) {
                          addReject(removeError);
                        }
                        else {
                          addResolve();
                        }
                      }
                    )

                  }
                )

              }

            )

            Promise.all(removePromises)
              .then(
                () => {
                  conn.release();
                  resolve();
                }
              )
              .catch(
                (error) => {
                  console.log('錯誤!!!!!!!!!!!!!學生刪除失敗');

                  reject(error);
                }
              )

          }
        }
      )
    }
  )

}

// 辰翰 9/2 透過CSV檔新增題目
const addQuestionByCsv = (inputValues) => {

  const question_type = inputValues.params.question_type;
  const selected_questions = inputValues.params.selected_questions;

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {

          if (connError) {
            reject(connError);
          }
          else {

            if (question_type == '選擇題') {

              const addPromises = selected_questions.map(

                question => {

                  return new Promise(
                    (addResolve, addReject) => {

                      conn.beginTransaction(
                        err => {
                          if (err) {
                            addReject(err);
                          }
                          else {

                            let mysqlbody =
                              `
                                INSERT INTO question_lib (question_type, exam_type, degree, content, answer)
                                VALUES ('選擇題', '${question.exam_type}', '${question.degree}', '${question.content}', '${question.answer}');
                              `
                            conn.query(
                              mysqlbody,
                              (error, result) => {

                                if (error) {
                                  conn.rollback( // 如果這裡出錯就撤回前一個SQL請求
                                    () => {
                                      console.log('幹SQL錯誤！', error);
                                      addReject(error);
                                    }
                                  )
                                }

                                else {

                                  const lastQuestionId = result.insertId;

                                  mysqlbody =
                                    `
                                    INSERT INTO choicequestion_detail (option1, option2, option3, option4, answer_explain, question_id)
                                    VALUES ('${question.option1}', '${question.option2}', '${question.option3}', '${question.option4}', '${question.answer_explain}', '${lastQuestionId}');
                                  `

                                  conn.query(
                                    mysqlbody,
                                    (error, result) => {

                                      if (error) {
                                        conn.rollback( // 如果這裡出錯就撤回前一個SQL請求
                                          () => {
                                            console.log('幹SQL錯誤！', error);
                                            addReject(error);
                                          }
                                        )
                                      }

                                      else {

                                        const insertPromises = question.concept_ids.map(

                                          concept_id => {

                                            return new Promise(
                                              (insertResolve, insertReject) => {

                                                let insertQuery = `
                                                  INSERT INTO question_concept
                                                    (question_id, concept_id)
                                                  VALUES
                                                    (${lastQuestionId}, ${concept_id})`;

                                                conn.query(
                                                  insertQuery,
                                                  (insertError) => {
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

                                        const handleError = (err) => {
                                          conn.rollback(
                                            () => {
                                              conn.release();
                                              reject(err);
                                            }
                                          );
                                        };

                                        Promise.all(insertPromises)
                                          .then(
                                            () => {
                                              conn.commit(
                                                commitError => {
                                                  if (commitError) {
                                                    handleError(commitError);
                                                  }
                                                  else {
                                                    console.log('SQL終於成功了喔！');
                                                    addResolve();
                                                  }
                                                }
                                              );
                                            }
                                          )
                                          .catch(handleError);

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

              )

              Promise.all(addPromises)
                .then(
                  () => {
                    conn.release();
                    resolve();
                  }
                )
                .catch(
                  (error) => {
                    console.log('錯誤!!!!!!!!!!!!!CSV匯入失敗');
                    reject(error);
                  }
                )

            }
            else if (question_type == '簡答題') {

              const addPromises = selected_questions.map(

                question => {

                  return new Promise(
                    (addResolve, addReject) => {

                      conn.beginTransaction(
                        err => {

                          const handleError = (err) => {
                            conn.rollback(
                              () => {
                                conn.release();
                                addReject(err);
                              }
                            );
                          };

                          if (err) {
                            addReject(err);
                          }
                          else {

                            let mysqlbody = `
                              INSERT INTO question_lib
                                (question_type, exam_type, degree, content, answer)
                              VALUES
                                ('簡答題', '${question.exam_type}', '${question.degree}', '${question.content}', '${question.answer}');
                            `

                            conn.query(
                              mysqlbody,
                              (error, result) => {
                                if (error) {
                                  console.log('幹簡答題CSV匯入錯誤！', error);
                                  conn.release();
                                  addReject(error);
                                }
                                else {

                                  const lastQuestionId = result.insertId;

                                  const insertPromises = question.concept_ids.map(
                                    concept_id => {
                                      return new Promise(
                                        (insertResolve, insertReject) => {

                                          let insertQuery = `
                                            INSERT INTO question_concept
                                              (question_id, concept_id)
                                            VALUES
                                              (${lastQuestionId}, ${concept_id})`;

                                          conn.query(
                                            insertQuery,
                                            (insertError) => {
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
                                  )

                                  Promise.all(insertPromises)
                                    .then(
                                      () => {
                                        conn.commit(
                                          commitError => {
                                            if (commitError) {
                                              handleError(commitError);
                                            }
                                            else {
                                              console.log('SQL終於成功了喔！');
                                              addResolve(result);
                                            }
                                          }
                                        );
                                      }
                                    )
                                    .catch(handleError);

                                }

                              }
                            )

                          }
                        }
                      )

                    }
                  )

                }

              )

              Promise.all(addPromises)
                .then(
                  () => {
                    conn.release();
                    resolve();
                  }
                )
                .catch(
                  (error) => {
                    console.log('幹簡答題CSV匯入錯誤！');
                    reject(error);
                  }
                )

            }

          }
        }
      )
    }
  )

}

// 辰翰 9/2 根據概念名稱獲取概念ID
const getConceptIdByName = (concept_name) => {

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              SELECT
                concept_id
              FROM
                concept_lib
              WHERE
                concept_name = '${concept_name}';
            `

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                }
                else {
                  resolve(result[0].concept_id);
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

// 辰翰 9/10 新增使用紀錄
const addRecord = (login_id, record_action) => {

  function formatDateTime(date) {

    const year = date.getFullYear();
    const month = `0${date.getMonth() + 1}`.slice(-2);
    const day = `0${date.getDate()}`.slice(-2);

    let hour = date.getHours();
    const minute = `0${date.getMinutes()}`.slice(-2);
    const second = `0${date.getSeconds()}`.slice(-2);

    const period = hour >= 12 ? '下午' : '上午';

    hour = hour % 12 || 12; // 取除 12 的餘數，若餘數為 0 則為 12
    const formattedHour = `0${hour}`.slice(-2); // 在前面補0且取最後兩位(確保始終以兩位數表示)

    const result = {
      formattedDate: `${year}/${month}/${day}`,
      formattedTime: `${period} ${formattedHour}:${minute}:${second}`
    }

    return result;

  }

  const date = new Date();
  const taipeiTime = new Date(date.toLocaleString('en-US', { timeZone: 'Asia/Taipei' }));
  const formattedDateTime = formatDateTime(taipeiTime);

  const record_date = formattedDateTime.formattedDate;
  const record_time = formattedDateTime.formattedTime;

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {
            let mysqlbody = `
              INSERT INTO
                record_lib (record_date, record_time, login_id, record_action)
              VALUES
                ('${record_date}', '${record_time}', '${login_id}', '${record_action}');`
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

// 辰翰 9/10 獲取所有使用紀錄
const GetAllRecord = () => {

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {



            let mysqlbody = `
              SELECT
                *
              FROM
                record_lib
              ORDER BY 
                record_id DESC;`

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

// 羽喬 9/13 抓舊密碼
const CheckPassword = (username, password) => {
  // console.log('接收到的用户名: ', username);
  console.log('接收到的密码: ', password);
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {
            let mysqlbody = `SELECT password FROM login WHERE username = ?;`
            conn.query(
              mysqlbody,
              [username],
              (error, result) => {
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                }
                else {
                  console.log(result);

                  const dbPassword = result[0].password;
                  const isSamePassword = (dbPassword === password);
                  console.log('dasssssssssssssssssssss');

                  resolve({ isSamePassword: isSamePassword });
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

// 羽喬 9/11 更新使用者密碼
const ChangePassword = (username, newPassword) => {
  console.log('接收到的用户名: ', username);
  console.log('接收到的新密码: ', newPassword);
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {
            let mysqlbody = `UPDATE login SET password = ? WHERE username = ?;`
            conn.query(
              mysqlbody,
              [newPassword, username],
              (error, result) => {
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                }
                else {
                  // console.log(result)
                  resolve({ result: true });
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

// 辰翰 9/12 獲取註冊表資料
const GetAllRegistry = () => {

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {



            // 照註冊順序排序
            let mysqlbody = `SELECT * FROM registry_lib ORDER BY registry_lib.registry_id;`
            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                }
                else {

                  result = result.map(
                    item => {
                      return {
                        ...item,
                        username: Decrypt(item.username)
                      };
                    }
                  );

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


// 辰翰 9/12 新增學號到註冊表
const addUserToRegistry = (inputValues) => {

  const selected_user = inputValues.selected_user;
  const registryTable_data = inputValues.registryTable_data;
  const class_id = inputValues.class_id;

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let successCount = 0;
            let failureCount = 0;

            const addPromises = selected_user.map(
              user => {

                // 驗證輸入之學號是否合法 ----------------------
                let isLegal = true;

                if (!user.username) {
                  isLegal = false;
                  failureCount++;
                }
                else if (! /^\d{10}$/.test(user.username)) {
                  isLegal = false;
                  failureCount++;
                }
                else {
                  const isDuplicate = registryTable_data.some(
                    (existedUser) => existedUser.username == user.username
                  )
                  if (isDuplicate) {
                    isLegal = false;
                    failureCount++;
                  }
                }
                // 驗證輸入之學號是否合法 END ----------------------

                if (isLegal == true) {

                  successCount++;
                  const encrypted = Encrypt(user.username);

                  return new Promise(
                    (addResolve, addReject) => {

                      let mysqlbody =
                        `
                          INSERT INTO registry_lib
                            (username, class_id)
                          VALUES
                            ('${encrypted}', '${class_id}');
                        `

                      conn.query(
                        mysqlbody,
                        (error, result) => {
                          if (error) {
                            console.log('幹註冊表excel匯入錯誤！', error);
                            addReject(error);
                          }
                          else {
                            addResolve(result);
                          }
                          conn.release();
                        }
                      )

                    }
                  )
                }

              }
            )

            Promise.all(addPromises)
              .then(
                () => {

                  conn.release();

                  const result = {
                    successCount: successCount,
                    failureCount: failureCount
                  }

                  resolve(result);

                }
              )
              .catch(
                (error) => {
                  console.log('錯誤!!!!!!!!!!!!!');
                  reject(error);
                }
              )

          }
        }
      )
    }
  )

}

// 辰翰 9/12 根據ID刪除註冊表中學號
const removeUserFromRegistry = (inputValues) => {

  const selected_user = inputValues.selected_user;

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            const removePromises = selected_user.map(
              registry_id => {

                return new Promise(
                  (addResolve, addReject) => {

                    let mysqlbody = `
                      DELETE FROM
                        registry_lib
                      WHERE
                        registry_id = ${registry_id};`

                    conn.query(
                      mysqlbody,
                      (error, result) => {
                        if (error) {
                          console.log('幹刪除錯誤！', error);
                          addReject(error);
                        }
                        else {
                          addResolve(result);
                        }
                        conn.release();
                      }
                    )

                  }
                )

              }
            )

            Promise.all(removePromises)
              .then(
                () => {
                  conn.release();
                  resolve();
                }
              )
              .catch(
                (error) => {
                  console.log('錯誤!!!!!!!!!!!!!');
                  reject(error);
                }
              )

          }
        }
      )
    }
  )

}

// 辰翰 10/4 獲取question_lib所有question_id
const getAllQuestionIdFromQuestionLib = () => {

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              SELECT
                question_id
              FROM
                question_lib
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

// 辰翰 10/4 獲取question_concept所有question_id
const getAllQuestionIdFromQuestionConcept = () => {

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              SELECT DISTINCT
                question_id
              FROM
                question_concept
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

// 辰翰 10/4 為沒有概念的題目加上default概念
const addDefaultConcept = (question_ids) => {

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            const addPromises = question_ids.map(
              question => {

                return new Promise(
                  (addResolve, addReject) => {

                    let mysqlbody = `
                      INSERT INTO
                        question_concept (question_id, concept_id)
                      VALUES
                        ('${question.question_id}', 1);
                    `

                    conn.query(
                      mysqlbody,
                      (error, result) => {
                        if (error) {
                          console.log('幹新增錯誤！', error);
                          addReject(error);
                        }
                        else {
                          addResolve(result);
                        }
                        conn.release();
                      }
                    )

                  }
                )

              }
            )

            Promise.all(addPromises)
              .then(
                () => {
                  conn.release();
                  resolve();
                }
              )
              .catch(
                (error) => {
                  console.log('錯誤!!!!!!!!!!!!!');
                  reject(error);
                }
              )

          }
        }
      )
    }
  )

}

// 辰翰 10/25 輸入0或1，更改題目之驗證狀態
const modifyQuesVerification = (isVerified, question_id) => {

  console.log(isVerified);
  console.log(question_id);

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              UPDATE
                question_lib
              SET
                isVerified = '${isVerified}'
              WHERE
                question_id = ${question_id};`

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
// 嘉盛 11/11 上傳小幫手用戶的query
const UploadUserQuery = (insertValues) => {
  return new Promise((resolve, reject) => {
    // 獲取資料庫連接
    pool.getConnection((connectionError, conn) => {
      if (connectionError) {
        reject(connectionError);
      } else {
        console.log("Connecting to database...");
        console.log(insertValues);

        // 從 insertValues 中解構需要的欄位
        const { user_query, user_query_time } = insertValues.params;
        const login_id = insertValues.login_id
        console.log(login_id)
        // 檢查輸入資料
        if (!login_id || !user_query) {
          conn.release();
          return reject(new Error('Missing required fields: login_id or user_query'));
        }

        // SQL 插入語句
        const sql = `
          INSERT INTO helper_conversation_record (login_id, user_query, user_query_time)
          VALUES (?, ?, ?)
        `;

        // 執行資料庫插入
        conn.query(sql, [login_id, user_query, user_query_time], (error, result) => {
          if (error) {
            console.error("Error inserting data:", error);
            reject(error);
          } else {
            console.log("Data inserted successfully");
            resolve(result);
          }
          // 釋放資料庫連接
          conn.release();
        });
      }
    });
  });
};
// 嘉盛 11/12 把用戶的query傳給gpt並得到回應

const GetGptResponse = (login_id, user_query, user_query_time, res) => {
  if (!res) {
    throw new Error("Response object 'res' is required for SSE streaming.");
  }
  console.log("Triggering GPT response process...");
  console.log(`Received parameters: login_id=${login_id}, user_query=${user_query}, user_query_time=${user_query_time}`);

  (async () => {
    try {
      // Step 1: 查詢歷史對話
      console.log("[SSE] Starting DB lookup...");
      const sql = `
        SELECT user_query, gpt_response, user_query_time
        FROM helper_conversation_record
        WHERE login_id = ?
          AND user_query_time < ?
        ORDER BY user_query_time DESC
        LIMIT 3
      `;

      const historyResults = await new Promise((resolve, reject) => {
        pool.getConnection((connError, conn) => {
          if (connError) return reject(connError);
          conn.query(sql, [login_id, user_query_time], (error, results) => {
            conn.release();
            if (error) return reject(error);
            resolve(results);
          });
        });
      });

      console.log('[SSE] DB results:', historyResults);

      // 格式化對話歷史
      let conversationHistory = '';
      for (let i = historyResults.length - 1; i >= 0; i--) {
        const record = historyResults[i];
        conversationHistory += `User: ${record.user_query}\nAssistant: ${record.gpt_response}\n`;
      }

      // Step 2: 設定 SSE Header
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      });
      res.flushHeaders();
      console.log("[SSE] Headers flushed, SSE connection established.");

      // Step 3: 呼叫 Python 腳本
      console.log("[SSE] Spawning Python process...");
      const pythonProcess = spawn('python', ['gpt_response.py', user_query, conversationHistory]);

      let finalStdout = ''; // 用來累積 stdout 的內容（最後一個 JSON）
      let errorMessages = ''; // 用來累積 stderr 的錯誤訊息
      let firstStreamingTime = null;  // 用來記錄收到第一個串流訊息的時間

      // 監聽 stdout，同步串流輸出給前端，同時累積結果
      pythonProcess.stdout.on('data', (data) => {
        const chunk = data.toString();
        console.log(`[SSE] [python stdout chunk]:`, chunk);
        finalStdout += chunk;
        // 記錄第一次收到串流訊息的時間
        if (!firstStreamingTime) {
          firstStreamingTime = new Date();
        }
        res.write(`data: ${chunk}\n\n`);
      });
      
      // 累積 stderr 的輸出
      pythonProcess.stderr.on('data', (data) => {
        const chunk = data.toString();
        console.error(`[SSE] [python stderr]:`, chunk);
        errorMessages += chunk;
      });
      
      // Python 結束後處理結果
      pythonProcess.on('close', async (code) => {
        console.log(`[SSE] Python process closed with code = ${code}`);
        if (code !== 0) {
          // 若有錯誤訊息，將其傳送給前端
          const errMsg = errorMessages || "Python script failed";
          res.write(`event: error\ndata: ${JSON.stringify({ error: errMsg })}\n\n`);
          return res.end();
        }

        try {
          console.log("[SSE] Parsing final python output...");

          // 從 finalStdout 中找出最後一個 JSON 物件
          const jsonStart = finalStdout.lastIndexOf('{');
          if (jsonStart === -1) {
            throw new Error("No JSON object found in output");
          }
          const jsonStr = finalStdout.slice(jsonStart).trim();
          const responseJson = JSON.parse(jsonStr);
          const gpt_response = responseJson.response;

          // Step 4: 寫入 DB
          // 使用第一個串流訊息的時間，如果未收到則以當前時間作 fallback
          const gpt_response_time = formatDateTime(firstStreamingTime ? firstStreamingTime : new Date());
          const updateSql = `
            UPDATE helper_conversation_record
            SET gpt_response = ?, gpt_response_time = ?
            WHERE login_id = ? AND user_query_time = ?
          `;

          await new Promise((resolve, reject) => {
            pool.getConnection((connError, conn) => {
              if (connError) return reject(connError);
              conn.query(updateSql, [gpt_response, gpt_response_time, login_id, user_query_time], (error, result) => {
                conn.release();
                if (error) return reject(error);
                resolve(result);
              });
            });
          });

          // Step 5: 結束 SSE
          res.write(`event: end\ndata: ${JSON.stringify({ final_response: gpt_response })}\n\n`);
          console.log("[SSE] SSE connection ended successfully");
          res.end();
        } catch (error) {
          console.error('[SSE] Failed to parse Python script output:', error);
          res.write(`event: error\ndata: ${JSON.stringify({ error: "Failed to parse Python output" })}\n\n`);
          res.end();
        }
      });

    } catch (err) {
      console.error('[SSE] Error occurred:', err);
      res.write(`event: error\ndata: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    }

    function formatDateTime(date) {
      const d = new Date(date);
      const taipeiTime = new Date(d.toLocaleString('en-US', { timeZone: 'Asia/Taipei' }));
      const year = taipeiTime.getFullYear();
      const month = `0${taipeiTime.getMonth() + 1}`.slice(-2);
      const day = `0${taipeiTime.getDate()}`.slice(-2);
      const hour = `0${taipeiTime.getHours()}`.slice(-2);
      const minute = `0${taipeiTime.getMinutes()}`.slice(-2);
      const second = `0${taipeiTime.getSeconds()}`.slice(-2);
      return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
    }
  })();
};










// 必要的模組
// const fs = require('fs');
// const path = require('path');


// // 如果你需要資料庫pool, 假設你用的是 MySQL (請自行 import 對應的 pool)


// // 主函式



// // 從環境變數中讀取 Python 解釋器路徑，若沒有則預設為 'python'
// const pythonExecutable = "C:\\Users\\tcc88\\anaconda3\\envs\\myenv\\python.exe";

// const GetGptResponse = (login_id, user_query, user_query_time) => {
//   return new Promise(async (resolve, reject) => {
//     console.log("Triggering GPT response process...");
//     console.log(`Received parameters: login_id=${login_id}, user_query=${user_query}, user_query_time=${user_query_time}`);

//     try {
//       // Step 1: 查詢最近3筆歷史對話 (排除當前最新問題)
//       const sql = `
//         SELECT user_query, gpt_response, user_query_time
//         FROM helper_conversation_record
//         WHERE login_id = ?
//           AND user_query_time < ?
//         ORDER BY user_query_time DESC
//         LIMIT 3
//       `;
//       const historyResults = await new Promise((resolveQuery, rejectQuery) => {
//         pool.getConnection((connError, conn) => {
//           if (connError) return rejectQuery(connError);
//           conn.query(sql, [login_id, user_query_time], (error, results) => {
//             conn.release();
//             if (error) return rejectQuery(error);
//             resolveQuery(results);
//           });
//         });
//       });
//       console.log('History Results:', historyResults);

//       // 格式化對話歷史 (由最舊的對話開始排列)
//       let conversationHistory = '';
//       for (let i = historyResults.length - 1; i >= 0; i--) {
//         const record = historyResults[i];
//         conversationHistory += `User: ${record.user_query}\nAssistant: ${record.gpt_response}\n`;
//       }
//       console.log('Conversation History:', conversationHistory);

//       // Step 2: 呼叫 Python 腳本，並傳入 user_query 與 conversationHistory
//       // 依照你的錯誤訊息推測，需要往上退三層才能回到 /backend
//       const pythonScriptPath = path.join(
//         __dirname,
//         '..', // modules -> server
//         '..', // server -> src
//         '..', // src -> backend
//         'microsoft_graphrag',
//         'ragtest',
//         'query.py'
//       );

//       // 檢查檔案是否存在
//       if (!fs.existsSync(pythonScriptPath)) {
//         console.error('Error: Python script not found at', pythonScriptPath);
//         process.exit(1);
//       }

//       console.log('Spawning python script:', pythonScriptPath);

//       // 使用 -u 參數讓 Python 的 stdout/stderr 不被緩衝，並傳入 user_query 與 conversationHistory
//       const pythonProcess = spawn(pythonExecutable, [
//         '-u',
//         pythonScriptPath,
//         user_query,
//         conversationHistory
//       ], {
//         cwd: path.dirname(pythonScriptPath),
//         env: process.env
//       });

//       let result = ''; // 用來累積 Python stdout 的內容

//       // 捕捉 Python stdout
//       pythonProcess.stdout.on('data', (data) => {
//         result += data.toString();
//       });

//       // 捕捉 Python stderr
//       pythonProcess.stderr.on('data', (data) => {
//         console.error('[Python error]:', data.toString());
//       });

//       // 當 Python 程式結束時
//       pythonProcess.on('close', async (code) => {
//         console.log(`Python process exited with code ${code}`);
//         if (code !== 0) {
//           return reject(new Error('Python script failed with code ' + code));
//         }

//         // Step 3: 解析 Python 輸出的 JSON
//         try {
//           // 假設最後一行為 JSON 格式回應
//           const lines = result.trim().split('\n');
//           let jsonStr = "";
//           for (let i = lines.length - 1; i >= 0; i--) {
//             if (lines[i].trim().startsWith('{')) {
//               jsonStr = lines[i].trim();
//               break;
//             }
//           }

//           if (!jsonStr) {
//             return reject(new Error("No JSON response found in Python output"));
//           }

//           const responseJson = JSON.parse(jsonStr);
//           const gpt_response = responseJson.response;
//           console.log("GPT response received:", gpt_response);

//           // 取得台北時間 (自訂函式)
//           const gpt_response_time = formatDateTime(new Date());

//           // Step 4: 更新資料庫
//           const updateSql = `
//             UPDATE helper_conversation_record
//             SET gpt_response = ?, gpt_response_time = ?
//             WHERE login_id = ? AND user_query_time = ?
//           `;
//           await new Promise((resolveUpdate, rejectUpdate) => {
//             pool.getConnection((connError, conn) => {
//               if (connError) return rejectUpdate(connError);
//               conn.query(
//                 updateSql,
//                 [gpt_response, gpt_response_time, login_id, user_query_time],
//                 (error, result) => {
//                   conn.release();
//                   if (error) return rejectUpdate(error);
//                   resolveUpdate(result);
//                 }
//               );
//             });
//           });

//           // 全部完成，回傳 GPT 回應
//           resolve(gpt_response);
//         } catch (error) {
//           console.error('Failed to parse Python script output:', error);
//           reject(error);
//         }
//       });

//     } catch (err) {
//       reject(err);
//     }

//     // 格式化台北時間 (自訂函式)
//     function formatDateTime(date) {
//       const d = new Date(date);
//       const taipeiTime = new Date(
//         d.toLocaleString('en-US', { timeZone: 'Asia/Taipei' })
//       );
//       const year = taipeiTime.getFullYear();
//       const month = `0${taipeiTime.getMonth() + 1}`.slice(-2);
//       const day = `0${taipeiTime.getDate()}`.slice(-2);
//       const hour = `0${taipeiTime.getHours()}`.slice(-2);
//       const minute = `0${taipeiTime.getMinutes()}`.slice(-2);
//       const second = `0${taipeiTime.getSeconds()}`.slice(-2);
//       return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
//     }
//   });
// };












// 辰翰 12/3 根據class_id取得該課程對應的所有學生紀錄
const getRecordByClassid = (class_id) => {

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              SELECT
                record_date, record_time, record_action, login.username, login.login_id
              FROM
                class_student
              JOIN
                record_lib
              ON
                class_student.login_id = record_lib.login_id
              JOIN
                login
              ON
                class_student.login_id = login.login_id
              WHERE
                class_student.class_id = '${class_id}'
            `

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                }
                else {

                  result.forEach(
                    record => {
                      record.username = Decrypt(record.username); // 解密
                    }
                  );

                  console.log(result);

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

// 辰翰 2025/2/10 寫入 material_lib
const addMaterial = (material_name) => {

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              INSERT INTO material_lib
                (material_name)
              VALUES
                ('${material_name}');`

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                }
                else {
                  resolve(result.insertId);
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

// 辰翰 2025/2/17 根據 class_id 獲取該課程對應註冊表
const getRegistryByClassid = (class_id) => {

  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              SELECT
                *
              FROM
                registry_lib
              WHERE
                registry_lib.class_id = '${class_id}'
              ORDER BY
                registry_lib.registry_id;
            `

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject(error);
                }
                else {

                  result = result.map(
                    item => {
                      return {
                        ...item,
                        username: Decrypt(item.username)
                      };
                    }
                  );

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

// 辰翰 2025/2/19 根據 login_id 取得該學生對應的修課資訊
const getCourseInfoByUsername = (login_id) => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              SELECT
                class_id, \`group\`
              FROM
                class_student
              WHERE
                login_id = '${login_id}'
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

// 辰翰 2025/2/19 根據 login_id 取得該學生對應的修課資訊
const getExamByClassId = (class_id) => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              SELECT
                exam_id, start_time, end_time, week
              FROM
                exam_lib
              WHERE
                class_id = '${class_id}'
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

// 辰翰 2025/2/26 寫入測驗
const addExam = (class_id, week, start_time, end_time) => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              INSERT INTO exam_lib
                (class_id, week, start_time, end_time)
              VALUES
                ('${class_id}', '${week}', '${start_time}', '${end_time}');
            `

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject('測驗寫入失敗');
                }
                else {
                  resolve('測驗寫入成功');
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

// 辰翰 2025/2/26 透過exam_id刪除測驗
const removeExamByExam = (exam_id) => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              DELETE FROM
                exam_lib
              WHERE
                exam_id = ${exam_id};
            `

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject('測驗寫入失敗');
                }
                else {
                  resolve('測驗寫入成功');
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

// 辰翰 2025/2/26 透過 class_id 、 week 獲取該課程該週的所有概念
const getAllConceptByClassIdAndWeek = (class_id, week) => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              SELECT
                DISTINCT concept_id
              FROM
                week_concept
              WHERE
                class_id = '${class_id}' AND
                week = '${week}'
            `

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹測驗寫入失敗!!!!!!!!!!!', error);
                  reject();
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

// 辰翰 2025/2/27 透過 concept_id 獲取該概念所對應的所有題目資訊
const getAllQuestionByConcept = (concept_id) => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              SELECT
                  GROUP_CONCAT(concept_lib.concept_name ORDER BY concept_lib.concept_id SEPARATOR ', ') AS concept_names,
                  question_lib.question_id,
                  question_lib.content, 
                  question_lib.answer,
                  question_lib.exam_type
              FROM
                question_lib
              JOIN question_concept ON
                question_lib.question_id = question_concept.question_id 
              JOIN concept_lib ON
                question_concept.concept_id = concept_lib.concept_id 
              WHERE
                question_lib.question_id IN (
                  SELECT question_id FROM question_concept WHERE concept_id = '${concept_id}'
                )
              AND
                question_lib.question_type = '簡答題' 
              AND
                question_lib.isVerified = 1 
              GROUP BY
                question_lib.question_id, question_lib.content, question_lib.answer;
            `

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹題目獲取失敗!!!!!!!!!!!', error);
                  reject();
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

// 辰翰 2025/2/27 清空該測驗所有題目
const clearExamQues = (exam_id) => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              DELETE FROM
                exam_question
              WHERE 
                exam_id = ${exam_id};
            `

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹測驗題目清空失敗!!!!!!!!!!!', error);
                  reject();
                }
                else {
                  resolve();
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

// 辰翰 2025/2/27 將題目新增到測驗
const addExamQues = (exam_id, question_id) => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              INSERT INTO exam_question
                (exam_id, question_id)
              VALUES
                ('${exam_id}', '${question_id}');
            `

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹測驗題目新增失敗!!!!!!!!!!!', error);
                  reject();
                }
                else {
                  resolve();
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

// 辰翰 2025/2/27 根據 exam_id 獲取該測驗的所有題目的 question_id
const getQestionIDsByExamID = (exam_id) => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {

            let mysqlbody = `
              SELECT
                question_id
              FROM
                exam_question
              WHERE
                exam_id = '${exam_id}'
            `

            conn.query(
              mysqlbody,
              (error, result) => {
                if (error) {
                  console.log('幹測驗 question_id 失敗!!!!!!!!!!!', error);
                  reject();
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

// 辰翰 2025/3/3 輸入 SQL query，回傳query之結果
const execute_query = (sqlQuery) => {
  return new Promise(
    (resolve, reject) => {
      pool.getConnection(
        (connError, conn) => {
          if (connError) {
            reject(connError);
          }
          else {
            conn.query(
              sqlQuery,
              (error, result) => {
                if (error) {
                  console.log('幹SQL錯誤!!!!!!!!!!!', error);
                  reject();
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

// 辰翰 2025/3/3 獲取所有概念
const getAllConcepts = () => {

  const sqlQuery = `
    SELECT
      *
    FROM
      concept_lib
  `

  return execute_query(sqlQuery);

}

// 辰翰 2025/3/3 寫入複數概念
const addConcepts = (concepts) => {

  const addPromises = concepts.map(
    concept_name => {
      return addConcept(concept_name)
    }
  )

  return Promise.all(addPromises)

}

// 辰翰 2025/3/3 寫入教材概念關聯(單筆)
const addMaterialConcept = (material_id, concept_id) => {

  const sqlQuery = `
    INSERT INTO material_concept
      (material_id, concept_id)
    VALUES
      ('${material_id}', '${concept_id}');
  `

  return execute_query(sqlQuery);

}

// 辰翰 2025/3/3 寫入教材概念關聯(複數筆)
const addMaterialConcepts = (material_id, concept_ids) => {

  const addPromises = concept_ids.map(
    concept_id => {
      return addMaterialConcept(material_id, concept_id)
    }
  )

  return Promise.all(addPromises)

}

// 辰翰 2025/3/3 修改測驗開始時間
const modifyExamStartTime = (material_id, newStartTime) => {

  const sqlQuery = `
    UPDATE
      exam_lib
    SET
      start_time = '${newStartTime}'
    WHERE
      exam_id = ${material_id};
  `

  return execute_query(sqlQuery);

}



// 嘉盛 2025/3/10 根據login_id取得小幫手對話紀錄
const GetHelperRecord = (login_id) => {
  console.log("login_id:", login_id);
  const sqlQuery = `
    SELECT 
      user_query, 
      gpt_response, 
      user_query_time
    FROM 
      helper_conversation_record
    WHERE 
      login_id = ?
    ORDER BY 
      user_query_time ASC
  `;
  
  return new Promise((resolve, reject) => {
    pool.getConnection((connError, conn) => {
      if (connError) {
        return reject(connError);
      }
      conn.query(sqlQuery, [login_id], (error, results) => {
        conn.release();
        if (error) {
          return reject(error);
        }
        resolve(results);
      });
    });
  });
};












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
// 辰翰 8/21
module.exports.getAllStudent = getAllStudent;
// 辰翰 8/22
module.exports.getAllClassStudent = getAllClassStudent;
// 辰翰 8/23
module.exports.modifyClassStudent = modifyClassStudent;
// 辰翰 8/23
module.exports.removeStudentByIdFromClassStudent = removeStudentByIdFromClassStudent;
// 辰翰 9/2
module.exports.addQuestionByCsv = addQuestionByCsv;
// 辰翰 9/2
module.exports.getConceptIdByName = getConceptIdByName;
// 辰翰 9/10
module.exports.addRecord = addRecord;
// 辰翰 9/10
module.exports.GetAllRecord = GetAllRecord;
// 羽喬 9/12
module.exports.ChangePassword = ChangePassword;
// 羽喬 9/13
module.exports.CheckPassword = CheckPassword;
// 辰翰 9/12
module.exports.GetAllRegistry = GetAllRegistry;
// 辰翰 9/12
module.exports.addUserToRegistry = addUserToRegistry;
// 辰翰 9/12
module.exports.removeUserFromRegistry = removeUserFromRegistry;
// 辰翰 10/4
module.exports.getAllQuestionIdFromQuestionLib = getAllQuestionIdFromQuestionLib;
// 辰翰 10/4
module.exports.getAllQuestionIdFromQuestionConcept = getAllQuestionIdFromQuestionConcept;
// 辰翰 10/4
module.exports.addDefaultConcept = addDefaultConcept;
// 辰翰 10/25
module.exports.modifyQuesVerification = modifyQuesVerification;
// 嘉盛 11/11
module.exports.UploadUserQuery = UploadUserQuery;
// 嘉盛 11/12
module.exports.GetGptResponse = GetGptResponse;
// 辰翰 12/3
module.exports.getRecordByClassid = getRecordByClassid;
// 辰翰 2025/2/10
module.exports.addMaterial = addMaterial;
// 辰翰 2025/2/17 根據 class_id 獲取該課程對應註冊表
module.exports.getRegistryByClassid = getRegistryByClassid;
// 辰翰 2025/2/19 根據 login_id 取得該學生對應的修課資訊
module.exports.getCourseInfoByUsername = getCourseInfoByUsername;
// 辰翰 2025/2/25 根據 class_id 獲取該課程對應測驗
module.exports.getExamByClassId = getExamByClassId;
// 辰翰 2025/2/26 寫入測驗
module.exports.addExam = addExam;
// 辰翰 2025/2/26 透過exam_id刪除測驗
module.exports.removeExamByExam = removeExamByExam;
// 辰翰 2025/2/26 透過 class_id 、 week 獲取該課程該週的所有概念
module.exports.getAllConceptByClassIdAndWeek = getAllConceptByClassIdAndWeek;
// 辰翰 2025/2/27 透過 concept_id 獲取該概念所對應的所有題目資訊
module.exports.getAllQuestionByConcept = getAllQuestionByConcept;
// 辰翰 2025/2/27 清空該測驗所有題目
module.exports.clearExamQues = clearExamQues;
// 辰翰 2025/2/27 將題目新增到測驗
module.exports.addExamQues = addExamQues;
// 辰翰 2025/2/27 根據 exam_id 獲取該測驗的所有題目的 question_id
module.exports.getQestionIDsByExamID = getQestionIDsByExamID;

// 辰翰 2025/3/3 輸入 SQL query，回傳query之結果
module.exports.execute_query = execute_query;
// 辰翰 2025/3/3
module.exports.getAllConcepts = getAllConcepts;
// 辰翰 2025/3/3
module.exports.addConcepts = addConcepts;
// 辰翰 2025/3/3
module.exports.addMaterialConcept = addMaterialConcept;
// 辰翰 2025/3/3
module.exports.addMaterialConcepts = addMaterialConcepts;
// 辰翰 2025/3/3
module.exports.modifyExamStartTime = modifyExamStartTime;
// 嘉盛 2025/3/10 根據login_id取得小幫手對話紀錄
module.exports.GetHelperRecord = GetHelperRecord;