var BaseRoute   = "//35.221.230.245:8888"
var loginAPI    = `${BaseRoute}/loginn`
var loggedinAPI = `${BaseRoute}/login_check`
var CheckNameAPI = `${BaseRoute}/check_username`
var CheckStudentTableAPI= BaseRoute + "/api/check_student_table"
var logoutAPI   = BaseRoute + "/logout"
var GetQuestionAPI = BaseRoute + "/api/get_question"
var GetAnswerAPI = BaseRoute + "/api/get_answer"
var signupAPI = BaseRoute + "/signup"
var GetGPTjudgeAPI = BaseRoute + "/api/get_gpt_judge"
var CatchStudentTableAPI = BaseRoute + "/api/catch_student_table"
var UploadGPTresAPI = BaseRoute + "/api/upload_gpt_response_table"
var UploadstdTableAPI = BaseRoute + "/api/upload_student_table"
var sql = `${BaseRoute}/sql`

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
    sql
 }