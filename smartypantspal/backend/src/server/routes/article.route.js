var express = require('express');
var router = express.Router();
var articleCtrl = require('../controllers/article.controller');

router.get('/get_question',articleCtrl.articlGetQuestion);
router.post('/upload_student_table',articleCtrl.articleupload_student_table); //更新上傳的TABLE
router.get('/check_student_table',articleCtrl.articleGetStudentTable);//確認是否達過題
router.get('/catch_student_table',articleCtrl.articleCatchStudentTable);//抓取先前答題成績
router.get('/get_answer',articleCtrl.articlGetAnswer);//抓題目的答案
router.post('/upload_gpt_response_table',articleCtrl.gpt_response_table); //更新上傳的TABLE
router.get('/get_gpt_judge',articleCtrl.articlGetGptJudge);//抓題目的答案
router.post('/upload_practice_table', articleCtrl.articlUploadPracticeTable);

module.exports = router;