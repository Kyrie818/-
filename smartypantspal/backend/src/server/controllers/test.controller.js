var testModule = require('../modules/test.module');
var practiceModule = require('../modules/practice.module');
// const { exec } = require('child_process'); // product version
const { spawn } = require('child_process'); // dev version
const {Encrypt, Decrypt} = require('../controllers/crypto.controller');
const { resolve } = require('path');





/* GET 取得題目 */
const TestGetQuestion = async (req, res) => {
  try{
    let exam_id = req.query.exam_id;
    if(exam_id){
      testModule.GetQuestionId(exam_id).then((result) => {
        console.log(result);

        res.send(result);
      }).catch((error) => {
        console.log(error);
        res.send(error);
      })
    }
    else{
      console.log('未輸入測驗編號');
      res.send('未輸入測驗編號');
    }
  }catch(error){
    console.log('error message: ', error);
    res.send(error);
  }
  
};


const GetQuestionDetail = (question_id) => {
  try{
    if(question_id){
      testModule.GetQuestionDetail(question_id).then((result) => {
        
      }).catch((error) => {
        console.log(error);
      })
    }
    else{
      return '沒有題目';
    }
  }catch(error){
    console.log('error message: ', error);
    return error;
  }
}



const practiceGetAnswer = (req, res) => {
  const SearchValues = req.query;
  console.log(SearchValues, '@@@')
  practiceModule.GetAnswer(SearchValues).then((result) => {
    res.send(result); // 成功回傳result結果
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};




/*改變狀態 POST */
const gpt_response_table = (req, res) => {
  // 取得修改參數
  const insertValues = req.body.params;

  // product version
  // const pythonProcess = exec(`/usr/src/app/venv/bin/python gpt.py '${JSON.stringify(insertValues)}' `, (error, stdout, stderr) => {
  //   if (error) {
  //     console.error(`exec error: ${error}`);
  //     return;
  //   }
  //   console.log(`Python output: ${stdout}`);
  // }); 

  // dev version
  const pythonProcess = spawn('python', ['gpt.py', JSON.stringify(insertValues)]);

  pythonProcess.stdout.on('data', (data) => {
    console.log(`stdout: ${data}`);
    try{
      let result = JSON.parse(data);
      res.send(result);
    }
    catch(error){
      console.log(error);
    }
  });

  pythonProcess.stderr.on('data', (data) => {
    console.error(`stderr: ${data}`);
  });

  pythonProcess.on('close', (code) => {
    console.log(`subprocess exited with exit code ${code}`);
    if (code !== 0) {
      res.send(new Error(`Python 脚本执行失败，退出码 ${code}`));
    } 
  });
};




// ok
const UploadTestAnswer = (req, res) => {
  try{
    let question_id = req.body.params.question_id;
    let student_anwser = req.body.params.student_answer;
    let answer_time = req.body.params.answer_time;
    let test_id = req.body.params.test_id;
    testModule.UploadTestAnswer(question_id, student_anwser, answer_time, test_id).then((result) => {
      console.log(result);
      if(result.affectedRows === 1){
        res.send('上傳成功');
      }
      else{
        res.send('上傳失敗');
      }
    }).catch((error) => {
      res.send(error);
    })
  }catch(error){
    console.log('error message: ', error);
    res.send(error);
  }
}



// ok
const GetTestWeek = (req, res) => {
  try{
    let class_id = req.query.class_id;
    if(class_id){
      testModule.GetWeek(class_id).then((result) => {
        console.log(result);
        res.send(result);
      }).catch((error) => {
        console.log(error);
        res.send(error);
      });
    }
    else{
      console.log("未輸入課程代號");
      res.send("未輸入課程代號");
    }
  }catch(error){
    console.log('error message: ', error);
    res.send(error);
  }
}




// ok
const UpdateTestRecord = (req, res) => {
  try{
    let score = req.body.params.score;
    let test_id = req.body.params.test_id;
    testModule.UpdateTestRecord(score, test_id).then((result) => {
      console.log(result);
      if(result.affectedRows === 1){
        res.send('更新成功');
      }
      else{
        res.send('更新失敗');
      }
    }).catch((error) => {
      res.send(error);
    })
  }catch(error){
    console.log('error message: ', error);
    res.send(error);
  }
}



// ok
const GetTestRecord = (req, res) => {
  try{
    let login_id = req.session.login_id;
    if(login_id){
      console.log(login_id);
      testModule.GetTestRecord(login_id).then((result) => {
        res.send(result);
      }).catch((error) => {
        res.send(error);
      });
    }
    else{
      res.send('沒有學生');
    }
  }catch(error){
    console.log(error);
    res.send(error);
  }
}




// 取得題目的所有資訊，包括答案和選項 ok
const GetTestQuestionInformation = async(req, res) => {
  try{
    let exam_id = req.query.exam_id;
    if(!exam_id){
      res.send('Missing parameters');
    }
    let question_id = await testModule.GetTestQeuestionId(exam_id);
    let [questions, answers, gpt_responds, student_responds] = await Promise.all([
      practiceModule.GetQuestionDetail(question_id),
      practiceModule.GetAnswer(question_id),
      testModule.GetGptRespond(question_id, exam_id),
      testModule.GetStudentRespond(question_id, exam_id)
    ]);
    const allQuestion = questions.map((question) => {
      const answer = answers.find((answer) => answer.question_id === question.question_id);
      if(answer){
        if(question.question_type === '選擇題'){
          question.answer = answer.answer;
        }
        else{
          question.correctAnswer = answer.answer;
        }
      }
      if(gpt_responds && gpt_responds.length > 0){
        const gpt_respond = gpt_responds.find((respond) => respond.question_id === question.question_id);
        if(gpt_respond){
          question.answer = gpt_respond.gpt_answer;
          question.explain = gpt_respond.gpt_explain;
          question.student_answer = gpt_respond.student_answer;
        }
      }
      if(student_responds && student_responds.length > 0){
        const student_respond = student_responds.find((respond) => respond.question_id === question.question_id);
        if(student_respond){
          question.student_answer = student_respond.student_answer;
        }
      }
      return question;
    })
    res.send(allQuestion);
  }catch(error){
    console.log(error);
    res.send(error);
  }
}



// ok
const UploadTestRecord = (req, res) => {
  try{
    let login_id = req.session.login_id;
    let class_id = req.body.params.class_option;
    let date = req.body.params.date;
    let week = req.body.params.class_range; 
    testModule.UploadTestRecord(class_id, login_id, date).then((result) => {
      let insertId = result;
      let placeholders = week.map(() => '(?, ?)').join(', ');
      console.log(placeholders);
      let weekItems = week.map(week => [insertId, week]);
      console.log(weekItems)
      testModule.UploadTestWeek(placeholders, weekItems).then((result) => {
        console.log(result);
        res.send(result);
      }).catch((error) => {
        console.log(error);
        res.send(error);
      });
    }).catch((error) => {
      res.send(error);
    })
  }catch(error){
    console.log(error);
    res.send(error);
  }
}



// 取得該次測驗所有題目id
const GetTestQeuestionId = (req, res) => {
  let SearchValues = req.query;
  testModule.GetTestQeuestionId(SearchValues).then((result) => {
    res.send(result);
  }).catch((error) => {
    res.send(error);
  })
}




const practiceUploadPracticeQuestion = (req, res) => {
  let insertValues = req.body;
  practiceModule.UplocadPracticeQuestion(insertValues).then((result) => {
    res.send(result);
  }).catch((error) => {
    res.send(error);
  })
}





module.exports.TestGetQuestion = TestGetQuestion;
module.exports.practiceGetAnswer = practiceGetAnswer;
module.exports.gpt_response_table = gpt_response_table;
module.exports.UploadTestAnswer = UploadTestAnswer;
module.exports.GetTestWeek = GetTestWeek; 
module.exports.UpdateTestRecord = UpdateTestRecord;
module.exports.GetTestRecord = GetTestRecord;
module.exports.UploadTestRecord = UploadTestRecord;
module.exports.GetTestQuestionInformation = GetTestQuestionInformation;
module.exports.GetTestQeuestionId = GetTestQeuestionId;
module.exports.practiceUploadPracticeQuestion = practiceUploadPracticeQuestion;