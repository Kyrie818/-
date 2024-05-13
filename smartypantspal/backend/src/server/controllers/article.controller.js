var articleModule = require('../modules/article.module');

/* POST新增 */
const articlePost = (req, res) => {
  const insertValues = req.body; //取得欄位值

  articleModule.NewArticle(insertValues).then((result) => {
    res.send(result); // 成功回傳result結果
  }).catch((err) => { return console.log(err); }); // 失敗回傳錯誤訊息
};

/* GET 取得 */
const articleGet = (req, res) => {
  console.log('2')
  const SearchValues = req.query;
  articleModule.selectArticle(SearchValues).then((result) => {
    res.send(result); // 成功回傳result結果
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};

/* POST修改 */
const articlePut = (req, res) => {
  // 取得修改參數
  const insertValues = req.body;
  articleModule.tableupdata(insertValues).then((result) => {
    res.send(result); // 回傳修改成功訊息
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};

/*改變狀態 POST */
const articleChange = (req, res) => {
  // 取得修改參數
  const insertValues = req.body;
  articleModule.changeArticle(insertValues).then((result) => {
    res.send(result); // 回傳修改成功訊息
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};

/* POST刪除 */
const articleRemove = (req, res) => {
  // 取得修改參數
  const insertValues = req.body;
  articleModule.removeArticle(insertValues).then((result) => {
    res.send(result); // 回傳修改成功訊息
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
}
// 新的表單進入資料庫
const articleNew = (req, res) => {
  const insertValues = req.body; //取得欄位值

  articleModule.newtable(insertValues).then((result) => {
    res.send(result);
  }).catch((err) => { return console.log(err); }); // 失敗回傳錯誤訊息
};
/* GET 取得 */
const articlGetID = (req, res) => {
  const SearchValues = req.query;

  articleModule.checkID(SearchValues).then((result) => {
    res.send(result);

    // 成功回傳result結果
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};
/*刪除表單 */
const articleDel = (req, res) => {
  // 取得修改參數
  const insertValues = req.body;
  articleModule.Deltable(insertValues).then((result) => {
    res.send(result); // 回傳修改成功訊息
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};
const articleRecent = (req, res) => {
  const SearchValues = req.query;
  articleModule.Recent(SearchValues).then((result) => {
    res.send(result); // 成功回傳result結果
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};




/*關鍵字查詢 */
const auto_complete = (req, res) => {
  // 取得修改參數
  const insertValues = req.query;
  articleModule.autocompletee(insertValues).then((result) => {
    res.send(result); // 回傳修改成功訊息
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};

/*關鍵字查詢 */
const get_keyword = (req, res) => {
  // 取得修改參數
  // const insertValues = req.query;
  articleModule.get_key_word().then((result) => {
    res.send(result); // 回傳修改成功訊息
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};
/*關鍵字新增 */
const post_keyword = (req, res) => {
  // 取得修改參數
  const insertValues = req.body;
  articleModule.postkeyword(insertValues).then((result) => {
    res.send(result); // 回傳修改成功訊息
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};
/*關鍵字修改 */
const edit_keyword = (req, res) => {
  // 取得修改參數
  const insertValues = req.body;
  console.log(insertValues)
  articleModule.edit(insertValues).then((result) => {
    res.send(result); // 回傳修改成功訊息
    console.log(result)
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};
/*關鍵字清除 */
const delete_key = (req, res) => {
  // 取得修改參數
  const insertValues = req.body;
  articleModule.delete_keyword(insertValues).then((result) => {
    res.send(result); // 回傳修改成功訊息
  }).catch((err) => { return res.send(err); }); // 失敗回傳錯誤訊息
};
module.exports.articlGetID = articlGetID;
module.exports.articlePost = articlePost;
module.exports.articleGet = articleGet;
module.exports.articleNew = articleNew;
module.exports.articlePut = articlePut;
module.exports.articleDel = articleDel;
module.exports.articleRecent = articleRecent;

module.exports.articleChange = articleChange;
module.exports.articleRemove = articleRemove;


module.exports.auto_complete = auto_complete;
module.exports.get_keyword = get_keyword;
module.exports.post_keyword = post_keyword;
module.exports.edit_keyword = edit_keyword;
module.exports.delete_key = delete_key;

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




module.exports.articlGetQuestion = articlGetQuestion;
module.exports.articleupload_student_table = articleupload_student_table;
module.exports.articleGetStudentTable = articleGetStudentTable;
module.exports.articleCatchStudentTable = articleCatchStudentTable;
module.exports.articlGetAnswer = articlGetAnswer;
module.exports.gpt_response_table = gpt_response_table;
module.exports.articlGetGptJudge = articlGetGptJudge;