// var BaseRoute   = "//smartypantspal.com" //for product version
var BaseRoute   = "//127.0.0.1:8000" //for dev and docker version
var loginAPI    = `${BaseRoute}/api/loginn`
var loggedinAPI = `${BaseRoute}/api/login_check`
var CheckNameAPI = `${BaseRoute}/api/check_username`
var CheckStudentTableAPI= BaseRoute + "/api/check_student_table"
var logoutAPI   = BaseRoute + "/api/logout"
var GetQuestionAPI = BaseRoute + "/api/get_question"
var GetAnswerAPI = BaseRoute + "/api/get_answer"
var signupAPI = BaseRoute + "/api/signup"
var GetGPTjudgeAPI = BaseRoute + "/api/get_gpt_judge"
var CatchStudentTableAPI = BaseRoute + "/api/catch_student_table"
var UploadGPTresAPI = BaseRoute + "/api/upload_gpt_response_table"
var UploadstdTableAPI = BaseRoute + "/api/upload_student_table"
var UploadPracticeTable = BaseRoute + "/api//upload_practice_table";
var sql = `${BaseRoute}/api/sql`

export{
    BaseRoute,
    loginAPI,
    loggedinAPI,
    CheckNameAPI,
    CheckStudentTableAPI,
    logoutAPI,
    GetQuestionAPI,
    GetAnswerAPI,
    signupAPI,
    GetGPTjudgeAPI,
    CatchStudentTableAPI,
    UploadGPTresAPI,
    UploadstdTableAPI,
    UploadPracticeTable,    
    sql
 }