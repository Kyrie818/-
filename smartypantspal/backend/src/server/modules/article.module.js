var mariadb = require('mariadb/callback');
var con = require('../../config/DBconfig');
const { exec } = require('child_process');

const pool = mariadb.createPool({
  port: con.port, // 連接阜號
  host: con.host, // 主機名稱 
  user: con.user, // 用戶名稱
  password: con.password, // 資料庫密碼
  database: con.database, // 資料庫名稱
  connectionLimit: con.connectionLimit //連線池限制
});

/* POST 新增 */
const NewArticle = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else {

        conn.query('INSERT INTO excel value (?,?,?,?,?,?,?)',
          [insertValues.id, insertValues.logo, insertValues.number, insertValues.user, insertValues.makedata, insertValues.enddata, insertValues.data], (error, result) => { // Article資料表寫入一筆資料
            if (error) {
              console.error('SQL error: ', error); // 寫入資料庫有問題時回傳錯誤
              reject(error);
            } else if (result.affectedRows == 1) {

              resolve(`新增成功！ _id: ${result}`); // 寫入成功回傳寫入id

            }
            conn.release();
          });
      }
    });
  });
};
const newtable = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else {

        conn.query('INSERT INTO addexcel value (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
          [insertValues.id, insertValues.day, insertValues.Logo, insertValues.bodynum, insertValues.endday, insertValues.username, insertValues.head, insertValues.item0, insertValues.item1, insertValues.item2, insertValues.item3, insertValues.item4, insertValues.item5, insertValues.note1, insertValues.note2, insertValues.note3, insertValues.note4, insertValues.note5, insertValues.record, insertValues.path, insertValues.imgpath, null], (error, result) => { // Article資料表寫入一筆資料
            if (error) {
              console.error('SQL error: ', error); // 寫入資料庫有問題時回傳錯誤
              reject(error);
            } else if (result.affectedRows == 1) {

              resolve(`新增成功！ _id: ${result}`); // 寫入成功回傳寫入id

            }
            conn.release();
          });
      }
    });
  });
};
/*  Article GET 取得  */
const selectArticle = (SearchValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else {
        let mysqlbody = `SELECT * FROM addexcel where ${SearchValues.select} LIKE ?`
        conn.query(mysqlbody, ['%' + SearchValues.id + '%'], (error, result) => {  // Article撈取所有欄位的值組
          console.log(SearchValues.select)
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

/* POST 修改內容 */
const tableupdata = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else { // Article資料表修改指定id一筆資料
        conn.query('UPDATE addexcel SET head=(?),Day=(?),LOGO=(?),BodyNum=(?),endDay=(?),Username=(?),item0=(?),item1=(?),item2=(?),item3=(?),item4=(?),item5=(?),note1=(?),note2=(?),note3=(?),note4=(?),note5=(?),record=(?),path=(?),imgpath=(?) WHERE ID = (?)',
          [insertValues.head, insertValues.day, insertValues.Logo, insertValues.bodynum, insertValues.endday, insertValues.username, insertValues.item0, insertValues.item1, insertValues.item2, insertValues.item3, insertValues.item4, insertValues.item5, insertValues.note1, insertValues.note2, insertValues.note3, insertValues.note4, insertValues.note5, insertValues.record, insertValues.path, insertValues.imgpath, insertValues.id], (error, result) => {
            if (error) {
              console.error('SQL error: ', error);// 寫入資料庫有問題時回傳錯誤
              reject(error);
            } else if (result.affectedRows === 0) { // 寫入時發現無該筆資料
              resolve('請確認修改Id！');
            } else if (result.affectedRows == 1) { // 寫入成功
              resolve(`修改成功！ _id: ${result.insertId}`);
            } else {
              resolve('資料無異動');
            }
            conn.release();
          });
      }
    });
  });
};

/* POST 修改狀態 */
const changeArticle = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else { // Article資料表修改指定id一筆資料
        conn.query('UPDATE article SET status=? WHERE _id = ?', [true, insertValues.id], (error, result) => {
          if (error) {
            console.error('SQL error: ', error);// 寫入資料庫有問題時回傳錯誤
            reject(error);
          } else if (result.affectedRows === 0) { // 寫入時發現無該筆資料
            resolve('請確認Id！');
          } else if (result.affectedRows == 1) { // 寫入成功
            resolve(`狀態修改成功！ _id: ${result.insertId}`);
          } else {
            resolve('資料無異動');
          }
          conn.release();
        });
      }
    });
  });
};


/* POST 修改狀態 */
const removeArticle = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else { // Article資料表修改指定id一筆資料
        conn.query('DELETE FROM article WHERE _id = ?', [insertValues.id], (error, result) => {
          if (error) {
            console.error('SQL error: ', error);// 寫入資料庫有問題時回傳錯誤
            reject(error);
          } else if (result.affectedRows === 0) { // 寫入時發現無該筆資料
            resolve('請確認Id！');
          } else if (result.affectedRows == 1) { // 寫入成功
            resolve(`刪除成功！ _id: ${result.insertId}`);
          } else {
            resolve('資料無異動');
          }
          conn.release();
        });
      }
    });
  });
};
const checkID = (SearchValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else {
        conn.query(`SELECT * FROM addexcel where ID=(?)`, [SearchValues.id], (error, result) => {  // Article撈取所有欄位的值組
          if (error) {
            console.error('SQL error: ', error);
            reject(error); // 寫入資料庫有問題時回傳錯誤
          } else {
            resolve(result); // 撈取成功回傳 JSON 資料
          }
          conn.release();
        }
        );
      }
    });
  });
};
const Deltable = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else { // Article資料表修改指定id一筆資料
        conn.query('DELETE FROM addexcel WHERE ID = ?', [insertValues.id], (error, result) => {
          if (error) {
            console.error('SQL error: ', error);// 寫入資料庫有問題時回傳錯誤
            reject(error);
          } else if (result.affectedRows === 0) { // 寫入時發現無該筆資料
            resolve('請確認Id！');
          } else if (result.affectedRows == 1) { // 寫入成功
            resolve(`刪除成功！ _id: ${result.insertId}`);
          } else {
            resolve('資料無異動');
          }
          conn.release();
        });
      }
    });
  });
};
/* get autocomplete關鍵字查詢 */
const autocompletee = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else {
        console.log(insertValues.key)
        let k = insertValues.key + '%'
        let query = 'SELECT * FROM autocomplete WHERE data like "' + k + '" '
        conn.query(query, (error, result) => { // Article資料表寫入一筆資料
          if (error) {
            console.error('SQL error: ', error); // 寫入資料庫有問題時回傳錯誤
            reject(error);
          } else {
            console.log(result, 'kk')
            resolve(result); // 寫入成功回傳寫入id
          }
          conn.release();
        });
      }
    });
  });
};

const Recent = (SearchValues) => {

  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else {
        conn.query('SELECT * from addexcel ORDER BY timedata DESC LIMIT 5', [], (error, result) => {  // Article撈取所有欄位的值組
          if (error) {
            console.error('SQL error: ', error);

            reject(error); // 寫入資料庫有問題時回傳錯誤
          } else {
            resolve(result); // 撈取成功回傳 JSON 資料

          }
          conn.release();
        }
        );
      }
    });
  });
};
/* get get_key_word關鍵字資料庫 */
const get_key_word = () => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else {
        let query = 'SELECT * FROM autocomplete '
        conn.query(query, (error, result) => { // Article資料表寫入一筆資料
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
/* POST 關鍵字 */
const postkeyword = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else { // Article資料表修改指定id一筆資料

        conn.query('INSERT INTO  autocomplete(product_number,data,unit) values(?,?,?)', [insertValues.new_number, insertValues.data1, insertValues.new_unit], (error, result) => {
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
/* POST 修改內容 */
const edit = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else { // Article資料表修改指定id一筆資料
        console.log(insertValues)
        conn.query('UPDATE autocomplete SET product_number=(?),data=(?),unit=(?) WHERE ac_id = (?)',
          [insertValues.product_num, insertValues.data, insertValues.unit, insertValues.id], (error, result) => {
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
/* POST 清除內容 */
const delete_keyword = (insertValues) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((connectionError, conn) => { // 資料庫連線
      if (connectionError) {
        reject(connectionError); // 若連線有問題回傳錯誤
      } else { // Article資料表修改指定id一筆資料
        conn.query('DELETE FROM autocomplete WHERE ac_id = ?', [insertValues.id], (error, result) => {
          if (error) {
            console.error('SQL error: ', error);// 寫入資料庫有問題時回傳錯誤
            reject(error);
          } else {
            conn.query('UPDATE autocomplete SET ac_id = ac_id - 1 WHERE ac_id > ?', [insertValues.id], (error, result) => {
              if (error) {
                console.error('SQL error: ', error);// 寫入資料庫有問題時回傳錯誤
                reject(error);
              } else {
                console.log(result)
                conn.query('ALTER TABLE autocomplete AUTO_INCREMENT=1;', (error, result) => {
                  if (error) {
                    console.error('SQL error: ', error);// 寫入資料庫有問題時回傳錯誤
                    reject(error);
                  } else {
                    console.log(result)
                    resolve('sucess');
                  }
                  conn.release();
                });
              }
              conn.release();
            });
            console.log(result)
            resolve('資料刪除');
          }
          conn.release();
        });





      }
    });
  });
};
module.exports.checkID = checkID;
module.exports.NewArticle = NewArticle;
module.exports.selectArticle = selectArticle;
module.exports.tableupdata = tableupdata;
module.exports.newtable = newtable;
module.exports.Deltable = Deltable;

module.exports.Recent = Recent;

module.exports.removeArticle = removeArticle;
module.exports.changeArticle = changeArticle;


module.exports.autocompletee = autocompletee;
module.exports.get_key_word = get_key_word;
module.exports.postkeyword = postkeyword;
module.exports.edit = edit;
module.exports.delete_keyword = delete_keyword;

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
      } else {
        // 將陣列轉換為字串
        const studentAnswersString = insertValues.student_anwser.join(', ');
        const questionIdsString = insertValues.question_id.join(', ');

        console.log(insertValues);
        conn.query('INSERT INTO student_anwser(class, session_range, degree, student, student_anwser, score, question_id_csv, anwser_date) values(?,?,?,?,?,?,?,?)',
          [insertValues.class, insertValues.session, insertValues.degree, insertValues.student, studentAnswersString, insertValues.score, questionIdsString, insertValues.date], (error, result) => {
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
            const pythonProcess = exec('/usr/src/app/venv/bin/python gpt.py', (error, stdout, stderr) => {
              if (error) {
                console.error(`exec error: ${error}`);
                return;
              }
              console.log(`Python output: ${stdout}`);
            }); // 替换 'your_script.py', 'arg1', 'arg2' 为实际的 Python 脚本路径和参数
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

        let mysqlbody = `SELECT * FROM gpt_judge where class=? AND session_range=? AND student=?`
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





module.exports.GetQuestion = GetQuestion;
module.exports.upload_student_table = upload_student_table;
module.exports.GetStudentTable = GetStudentTable;
module.exports.CatchStudentTable = CatchStudentTable;
module.exports.GetAnswer = GetAnswer;
module.exports.gpt_table = gpt_table;
module.exports.GetGptJudge = GetGptJudge;