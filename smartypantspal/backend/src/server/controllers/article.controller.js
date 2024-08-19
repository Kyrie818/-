var articleModule = require('../modules/article.module');

/* GET 取得 */
const articlGetQuestion = (req, res) => {
  const SearchValues = req.query;
  console.log(SearchValues, '@@@')
  articleModule.GetQuestion(SearchValues).then((result) => {
    res.send(result); // 成功回傳result結果
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};
/* GET 取得 */
const articleGetStudentTable = (req, res) => {
  const SearchValues = req.query;
  // console.log(SearchValues,'@@@')
  articleModule.GetStudentTable(SearchValues).then((result) => {
    res.send(result); // 成功回傳result結果
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};
/* GET 取得 */
const articleCatchStudentTable = (req, res) => {
  const SearchValues = req.query;
  // console.log(SearchValues,'@@@')
  articleModule.CatchStudentTable(SearchValues).then((result) => {
    res.send(result); // 成功回傳result結果
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};
/*改變狀態 POST */
const articleupload_student_table = (req, res) => {
  // 取得修改參數
  const insertValues = req.body;
  articleModule.upload_student_table(insertValues).then((result) => {
    res.send(result); // 回傳修改成功訊息
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};

const articlGetAnswer = (req, res) => {
  const SearchValues = req.query;
  console.log(SearchValues, '@@@')
  articleModule.GetAnswer(SearchValues).then((result) => {
    res.send(result); // 成功回傳result結果
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};
/*改變狀態 POST */
const gpt_response_table = (req, res) => {
  // 取得修改參數
  const insertValues = req.body;
  articleModule.gpt_table(insertValues).then((result) => {
    res.send(result); // 回傳修改成功訊息
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};


const articlGetGptJudge = (req, res) => {
  const SearchValues = req.query;
  // console.log(SearchValues,'@@@')
  articleModule.GetGptJudge(SearchValues).then((result) => {
    res.send(result); // 成功回傳result結果
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};

const articlUploadPracticeTable = (req, res) => {
  const insertValues = req.body;
  articleModule.upload_practice_table(insertValues).then((result) => {
    res.send(result);
  }).catch((error) => {
    res.send(error);
  })
}




module.exports.articlGetQuestion = articlGetQuestion;
module.exports.articleupload_student_table = articleupload_student_table;
module.exports.articleGetStudentTable = articleGetStudentTable;
module.exports.articleCatchStudentTable = articleCatchStudentTable;
module.exports.articlGetAnswer = articlGetAnswer;
module.exports.gpt_response_table = gpt_response_table;
module.exports.articlGetGptJudge = articlGetGptJudge;
module.exports.articlUploadPracticeTable = articlUploadPracticeTable;