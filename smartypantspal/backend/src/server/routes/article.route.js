var express = require('express');
var router = express.Router();
var articleCtrl = require('../controllers/article.controller');

router.get('/checkid',articleCtrl.articlGetID); //檢查˙流水號
router.post('/addList',articleCtrl.articlePost); //引用 article.controller 裡的 Function
router.get('/getList',articleCtrl.articleGet);  // 搜尋相似ID API
router.post('/updateList',articleCtrl.articlePut); //更新上傳的TABLE
router.post('/newtable',articleCtrl.articleNew);  //新TABLE
router.post('/removetable',articleCtrl.articleDel); //刪除表單
router.get('/recent',articleCtrl.articleRecent);//近期修改單


router.post('/changeStatus',articleCtrl.articleChange);//範例可複製用
router.post('/removeList',articleCtrl.articleRemove);//範例可複製用

router.get('/autoo',articleCtrl.auto_complete); //關鍵字查詢
router.get('/get_key_word',articleCtrl.get_keyword); //取關鍵字資料庫資料
router.post('/newkeyword',articleCtrl.post_keyword); //新增關鍵字資料庫資料
router.post('/edittable',articleCtrl.edit_keyword);  //修改關鍵字資料庫資料
router.post('/deletekey',articleCtrl.delete_key); //刪除關鍵字資料庫資料

router.get('/get_question',articleCtrl.articlGetQuestion);
router.post('/upload_student_table',articleCtrl.articleupload_student_table); //更新上傳的TABLE
router.get('/check_student_table',articleCtrl.articleGetStudentTable);//確認是否達過題
router.get('/catch_student_table',articleCtrl.articleCatchStudentTable);//抓取先前答題成績
router.get('/get_answer',articleCtrl.articlGetAnswer);//抓題目的答案
router.post('/upload_gpt_response_table',articleCtrl.gpt_response_table); //更新上傳的TABLE
router.get('/get_gpt_judge',articleCtrl.articlGetGptJudge);//抓題目的答案

module.exports = router;