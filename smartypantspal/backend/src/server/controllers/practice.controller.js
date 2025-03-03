var practiceModule = require('../modules/practice.module');
// const { exec } = require('child_process'); // product version
const { spawn } = require('child_process'); // dev version
const {Encrypt, Decrypt} = require('../controllers/crypto.controller');
const { resolve } = require('path');



//在給定的範圍內隨機挑選
function getRandom(question_id, freq){
  let randomQuestionArray = [];    //儲存被挑選到的question_id      
  let maxLength = 5;          //預設值

  //把太常出現的題目刪掉
  question_id = question_id.filter((question) => {
    return !freq.includes(question.question_id);
  });
  let selectLength = question_id.length;

  console.log('13' + question_id);
  //確保題目數量不會超過最大值
  if(selectLength > maxLength){
    selectLength = maxLength;
  }

  //隨機出題
  for(let i = 0; i < selectLength; i++){
    let randomNumber = Math.floor(Math.random() * (question_id.length));
    //確認不會有重複的值
    while(randomQuestionArray.includes(question_id[randomNumber].question_id)){
      randomNumber = Math.floor(Math.random() * (question_id.length));
    }
    randomQuestionArray.push(question_id[randomNumber].question_id);
  }
  return randomQuestionArray;
}




/* GET 取得題目 */
const practiceGetQuestion = async (req, res) => {
  const login_id = req.session.login_id;
  const SearchValues = req.query;
  console.log(SearchValues);

  //抓出太常出現的題目id以及題目列表
  Promise.all([
    practiceModule.GetQuestinFrequency(login_id),
    practiceModule.GetQuestion(SearchValues)
  ]).then(([questionFrequency, questionList]) => {
    if(questionList){
      console.log('44: enter', questionList);
      //經過隨機挑選出來的題號
      let id_array = getRandom(questionList, questionFrequency);

      if(id_array && id_array.length > 0){
        //根據題目去抓選項
        practiceModule.GetQuestionDetail(id_array).then((result) => {
          res.send(result);
        }).catch((error) => {
          console.log(error);
          res.send(error);
        });
      }
      else{
        res.send([]);
      }
    }
  }).catch((error) => {
    console.log(error);
    res.send(error);
  })
  
};



const practiceGetAnswer = (req, res) => {
  const question_id = req.query.question_id;
  console.log(question_id, '@@@')
  practiceModule.GetAnswer(question_id).then((result) => {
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

  pythonProcess.stdout.on('data', async(data) => {
    console.log(`stdout: ${data}`);
    try{
      let answerInfo = JSON.parse(data);
      await practiceModule.UploadPracticeTextAnswer(answerInfo, insertValues.practice_id, insertValues.answer_time)
      res.send(answerInfo);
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




const practiceUploadPracticeTable = (req, res) => {
  const insertValues = req.body;
  practiceModule.upload_practice_table(insertValues).then((result) => {
    res.send(result);
  }).catch((error) => {
    res.send(error);
  })
}




const practiceGetWeek = (req, res) => {
  try{
    let class_id = req.query.class_id;
    if(class_id){
      practiceModule.GetWeek(class_id).then((result) => {
        let weekArray = result.map((weekItem) => {
          let week = new Object();
          week.label = 'week' + weekItem.week;
          week.value = weekItem.week;
          week.disabled = false;
          return week;
        });
        res.send(weekArray);
      }).catch((error) => {
        console.log(error);
        res.send(error);
      })
    }
    else{
      console.log('未輸入課程編號');
      res.send('未輸入課程編號');
    }
  }catch(error){
    console.log('error message: ', error);
    res.send(error);
  }
}




const practiceGetClass = (req, res) => {
  try{
    let login_id = req.session.login_id;
    practiceModule.GetClass(login_id).then((result) => {
      if(result && result.length > 0){
        let classArray = [];
        classArray = result.map((classItem) => {
          let course = new Object();
          course.label = classItem.class_name;
          course.value = classItem.class_id;
          return course
        });
        console.log(classArray);
        res.send(classArray);
      }
      else{
        console.log("沒有課程")
        res.send([]);
      }
    }).catch((error) => {
      console.log(error);
      res.send(error);
    })
  }catch(error){
    console.log('error message: ', error);
    res.send(error);
  }
}




const practiceUpdatePracticeRecord = (req, res) => {
  const insertValues = req.body;
  practiceModule.UpdatePracticeRecord(insertValues).then((result) => {
    res.send(result);
  }).catch((error) => {
    res.send(error);
  })
}




const practiceGetPractiecRecord = (req, res) => {
  let login_id = req.session.login_id;
  console.log(login_id);
  // const SearchValues = req.query;
  practiceModule.GetPracticeRecord(login_id).then((result) => {
    res.send(result);
  }).catch((error) => {
    res.send(error);
  })
}




// //取得題目的所有資訊，包括答案和選項
const practiceGetQuestionInformation = async(req, res) => {
  try{
    let SearchValues = req.query;
    if(!SearchValues){
      res.send('Missing parameters');
    }
    let question_id = SearchValues.question_id;
    let [questions, answers, gpt_responds, student_responds] = await Promise.all([
      practiceModule.GetQuestionDetail(question_id),
      practiceModule.GetAnswer(question_id),
      practiceModule.GetGptRespond(SearchValues),
      practiceModule.GetStudentRespond(SearchValues)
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




const practiceUploadPracticeRecord = (req, res) => {
  //let insertValues = req.body;
  practiceModule.UploadPracticeRecord(req).then((result) => {
    res.send(result);
  }).catch((error) => {
    res.send(error);
  })
}




const practiceGetPracticeQeuestionId = (req, res) => {
  let SearchValues = req.query;
  practiceModule.GetPracticeQuestionId(SearchValues).then((result) => {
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





module.exports.practiceGetQuestion = practiceGetQuestion;
module.exports.practiceGetAnswer = practiceGetAnswer;
module.exports.gpt_response_table = gpt_response_table;
module.exports.practiceUploadPracticeTable = practiceUploadPracticeTable;
module.exports.practiceGetWeek = practiceGetWeek;
module.exports.practiceGetClass = practiceGetClass;
module.exports.practiceUpdatePracticeRecord = practiceUpdatePracticeRecord;
module.exports.practiceGetPractiecRecord = practiceGetPractiecRecord;
module.exports.practiceUploadPracticeRecord = practiceUploadPracticeRecord;
module.exports.practiceGetQuestionInformation = practiceGetQuestionInformation;
module.exports.practiceGetPracticeQeuestionId = practiceGetPracticeQeuestionId;
module.exports.practiceUploadPracticeQuestion = practiceUploadPracticeQuestion;