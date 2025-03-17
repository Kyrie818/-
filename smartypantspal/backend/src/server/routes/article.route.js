var express = require('express');
var router = express.Router();
var articleCtrl = require('../controllers/article.controller');
var loginCrtl = require('../controllers/login.controller');
var practiceCrtl = require('../controllers/practice.controller');
var testCrtl = require('../controllers/test.controller');



router.post('/loginn', loginCrtl.login);  //登入
router.post('/signup', loginCrtl.signup);  //註冊
router.post('/check_username', loginCrtl.checkUsername);  //檢查帳號是否重複
router.get('/login_check', loginCrtl.loginCheck);  //登入頁面檢查
router.post('/logout', loginCrtl.logout);  // 登出
router.get('/get_permission', loginCrtl.GetPermission);  //取得權限
router.post('/ChangePassword', loginCrtl.ChangePassword);  //更新密碼



router.get('/get_question', practiceCrtl.practiceGetQuestion);
router.get('/get_answer', practiceCrtl.practiceGetAnswer);//抓題目的答案
router.post('/upload_gpt_response_table', practiceCrtl.gpt_response_table); //更新上傳的TABLE
router.post('/upload_practice_table', practiceCrtl.practiceUploadPracticeTable);
router.get('/get_week', practiceCrtl.practiceGetWeek);
router.get('/get_class', practiceCrtl.practiceGetClass);
router.post('/update_practice_record', practiceCrtl.practiceUpdatePracticeRecord);
router.get('/get_practice_record', practiceCrtl.practiceGetPractiecRecord);
router.post('/upload_practice_record', practiceCrtl.practiceUploadPracticeRecord);
router.get('/get_question_information', practiceCrtl.practiceGetQuestionInformation);
router.get('/get_practice_question_id', practiceCrtl.practiceGetPracticeQeuestionId);
router.post('/upload_practice_question', practiceCrtl.practiceUploadPracticeQuestion);


router.get('/get_test_week', testCrtl.GetTestWeek);
router.get('/get_test_record', testCrtl.GetTestRecord);
router.get('/get_test_question_information', testCrtl.GetTestQuestionInformation);
router.post('/upload_test_record', testCrtl.UploadTestRecord);
router.get('/get_test_question', testCrtl.GetTestQuestion);
router.post('/upload_test_radioAnswer', testCrtl.UploadTestRadioAnswer);
router.post('/upload_test_textAnswer', testCrtl.UploadTestTextAnswer);
router.post('/update_test_record', testCrtl.UpdateTestRecord);


// 辰翰 8/4 獲取pred_question所有資料
router.get('/get_allQuestion', articleCtrl.articlGetAllQuestion);
// 辰翰 8/11 獲取concept_lib所有資料
router.get('/get_allConcept', articleCtrl.articlGetAllConcept);
// 辰翰 8/13 新增概念
router.get('/add_concept', articleCtrl.articlAddConcept);
// 辰翰 8/13 刪除概念(連帶相關的題目一起刪除)
router.get('/remove_concept', articleCtrl.articlRemoveConcept);
// 辰翰 8/13 修改概念
router.get('/modify_concept', articleCtrl.articlModifyConcept);
// 辰翰 8/16 新增題目
router.get('/add_question', articleCtrl.articlAddQuestion);
// 辰翰 8/17 刪除概念(純刪除概念)
router.get('/remove_conceptOnly', articleCtrl.articlRemoveConceptOnly);
// 辰翰 8/17 刪除題目
router.get('/remove_question', articleCtrl.articlRemoveQuestion);
// 辰翰 8/17 修改題目
router.get('/modify_question', articleCtrl.articlModifyQuestion);
// 辰翰 8/18 獲取所有課程
router.get('/get_allClass', articleCtrl.articlGetAllClass);
// 辰翰 8/18 獲取所有週次概念
router.get('/get_allWeekConcept', articleCtrl.articlGetAllWeekConcept);
// 辰翰 8/18 修改週次概念
router.get('/modify_weekConcept', articleCtrl.articlModifyWeekConcept);
// 辰翰 8/21 獲取所有學生
router.get('/get_allStudent', articleCtrl.articlGetAllStudent);
// 辰翰 8/22 獲取所有課程學生
router.get('/get_allClassStudent', articleCtrl.articlGetAllClassStudent);
// 辰翰 8/23 修改課程學生
router.get('/modify_classStudent', articleCtrl.articlModifyClassStudent);
// 辰翰 8/23 透過login_id刪除課程學生
router.get('/remove_studentByIdFromClassStudent', articleCtrl.articlRemoveStudentByIdFromClassStudent);
// 辰翰 9/2 透過CSV檔新增題目
router.post('/add_QuestionByCsv', articleCtrl.articlAddQuestionByCsv);
// 辰翰 9/2 根據概念名稱獲取概念ID
router.post('/get_ConceptIdByName', articleCtrl.articlGetConceptIdByName);
// 辰翰 9/10 新增使用紀錄
router.get('/add_record', articleCtrl.articlAddRecord);
// 辰翰 9/10 獲取所有使用紀錄
router.get('/get_allRecord', articleCtrl.articlGetAllRecord);

// // 羽喬 9/11 更新使用者密碼
// router.post('/ChangePassword', articleCtrl.articlChangePassword);
// // 羽喬 9/13 抓舊密碼
// router.post('/CheckPassword', articleCtrl.articlCheckPassword);

// 辰翰 9/12 獲取註冊表資料
router.get('/get_allRegistry', articleCtrl.articlGetAllRegistry);
// 辰翰 9/12 新增學號到註冊表
router.post('/add_userToRegistry', articleCtrl.articlAddUserToRegistry);
// 辰翰 9/12 根據ID刪除註冊表中學號
router.post('/remove_userFromRegistry', articleCtrl.articlRemoveUserFromRegistry);
// 辰翰 9/12 根據ID刪除註冊表中學號
router.post('/add_conceptIfNotExist', articleCtrl.articlAddConceptIfNotExist);
// 辰翰 10/25 輸入0或1，更改題目之驗證狀態
router.post('/modify_quesVerification', articleCtrl.articlModifyQuesVerification);
// 嘉盛 11/11 上傳小幫手用戶的query
router.post('/upload_user_query', articleCtrl.articlUploadUserQuery);
// 嘉盛 11/12 得到小幫手用戶的query
router.post('/get_user_query', articleCtrl.articlGetUserResponse);
// 嘉盛 11/12 把用戶的query傳給gpt並得到回應
router.post('/get_gpt_response', articleCtrl.articlGetGptResponse);
// 辰翰 11/18 根據現有題目及選項內容重新生成選項
router.post('/option_regenerate', articleCtrl.articlOptionRegenerate);
// 辰翰 12/3 根據class_id取得該課程對應的所有學生紀錄
router.get('/get_recordByClassid', articleCtrl.articlGetRecordByClassid);
// 辰翰 2025/2/06 將pdf讀取出的文字轉成向量
router.post('/textToVector', articleCtrl.articlTextToVector);
// 辰翰 2025/2/06 從pdf讀取出的文字獲取概念
router.post('/fetch_conceptFromText', articleCtrl.articlFetchConceptFromText);
// 辰翰 2025/2/17 根據 class_id 獲取該課程對應註冊表
router.post('/get_registryByClassID', articleCtrl.articlGetRegistryByClassID);
// 辰翰 2025/2/25 根據 class_id 獲取該課程對應測驗
router.post('/get_examByClassId', articleCtrl.articlGetExamByClassId);
// 辰翰 2025/2/26 寫入測驗
router.post('/addExam', articleCtrl.articlAddExam);
// 辰翰 2025/2/26 透過exam_id刪除測驗
router.post('/removeExamByExam', articleCtrl.articlremoveExamByExam);
// 辰翰 2025/2/26 透過 class_id 、 week 獲取該課程該週的所有題目
router.post('/get_allQuestionByClassIdAndWeek', articleCtrl.articlGetAllQuestionByClassIdAndWeek);
// 辰翰 2025/2/27 設定測驗題目
router.post('/modify_examQues', articleCtrl.articlModifyExamQues);
// 辰翰 2025/2/27 根據 exam_id 獲取該測驗的所有題目的 question_id
router.post('/get_qestionIDsByExamID', articleCtrl.articlGetQestionIDsByExamID);
// 辰翰 2025/3/3 新增教材
router.post('/add_material', articleCtrl.articalAddMaterial);
// 辰翰 2025/3/3 修改測驗開始時間
router.post('/modify_examStartTime', articleCtrl.articalModifyExamStartTime);
// 嘉盛 2025/3/10 根據login_id取得小幫手對話紀錄
router.get('/get_HelperRecord', articleCtrl.articalGetHelperRecord);





module.exports = router;