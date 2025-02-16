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




const practiceUploadPracticeTable = (req, res) => {
  const insertValues = req.body;
  practiceModule.upload_practice_table(insertValues).then((result) => {
    res.send(result);
  }).catch((error) => {
    res.send(error);
  })
}




const practiceGetWeek = (req, res) => {
  const SearchValues = req.query;
  practiceModule.GetWeek(SearchValues).then((result) => {
    res.send(result);
  }).catch((error) => {
    res.send(error);
  })
}




const practiceGetClass = (req, res) => {
  practiceModule.GetClass().then((result) => {
  res.send(result);
  }).catch((error) => {
    res.send(error);
  })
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




const practiceGetQuestionInformation = async(req, res) => {
  try{
    let SearchValues = req.query;
    let question_id = SearchValues.question_id;
    let [questions, answers, gpt_responds, student_responds] = await Promise.all([
      new Promise((resolve, reject) => {
        try{
          resolve(practiceModule.GetQuestionDetail(question_id));
        }catch(error){
          console.log(error);
          reject('get question error');
        }
      }),
      new Promise((resolve, reject) => {
        try{
          resolve(practiceModule.GetAnswer(SearchValues));
        }catch(error){
          console.log(error);
          reject('get answer error');
        }
      }),
      new Promise((resolve, reject) => {
        try{
          resolve(practiceModule.GetGptRespond(SearchValues));
        }catch(error){
          console.log(error);
          reject('get gpt error');
        }
      }),
      new Promise((resolve, reject) => {
        try{
          resolve(practiceModule.GetStudentRespond(SearchValues));
        }catch(error){
          console.log(error);
          reject('get student respond error');
        }
      })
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
    res.send('e04');
  }
}

// const practiceGetQuestionInformation = (req, res) => {
//   let SearchValues = req.query;
//   practiceModule.GetQuestionInformation(SearchValues).then((result) => {
//     res.send(result);
//   }).catch((error) => {
//     res.send(error);
//   })
// }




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




// const test = (req, res) => {
//   let SearchValues = req.query;
//   practiceModule.test(SearchValues).then((result) => {
//     res.send(result);
//   }).catch((error) => {
//     res.send(error);
//   })
// }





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

// module.exports.test = test;