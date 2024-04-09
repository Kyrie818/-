var express = require('express');
var router = express.Router();
var path = require('path'); 
var fs = require('fs');
var multer  = require('multer');

var uploadFolder = './imgupload/';
// 使用硬碟儲存模式設定存放接收到的檔案的路徑以及檔名
var storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // 接收到檔案後輸出的儲存路徑（若不存在則需要建立）
        createFolder(uploadFolder)
        
        cb(null, uploadFolder);    
    },
    filename: function (req, file, cb) {
        
        // 將儲存檔名設定為 時間戳 + 檔案原始名，比如 151342376785-123.jpg
        cb(null, file.originalname);  
    }
});

// 建立資料夾  使用此程式碼就是為了讓我們查詢磁碟中是否有該資料夾，如果沒有，可以自動建立，而不是我們提前手動建立好。如果不使用此程式碼，則我們再使用該資料夾之前，需要手動建立好當前問價夾
var createFolder = function(folder){
    try{
        // 測試 path 指定的檔案或目錄的使用者許可權,我們用來檢測檔案是否存在
        // 如果檔案路徑不存在將會丟擲錯誤"no such file or directory"
        fs.accessSync(folder); 
    }catch(e){
        // 資料夾不存在，以同步的方式建立檔案目錄。
        fs.mkdirSync(folder);
    }  
};

 
// createFolder(uploadFolder);

// 建立 multer 物件
var upload = multer({ storage: storage });
router.post('/createfile', function(req, res) {
   
    console.log(req.body)
    uploadFolder='./imgupload/'+req.body.id
    res.json({res_code: '0'});
});

/* POST upload listing. */
router.post('/upload', upload.fields([{ name: 'file' }]), function(req, res, next) {
    
    var file = req.files.file[0];
    console.log(uploadFolder)  
   
   
    console.log('檔案型別：%s', file.mimetype);
    console.log('原始檔名：%s', file.originalname);
    console.log('檔案大小：%s', file.size);
    console.log('檔案儲存路徑：%s', file.path);
    // 接收檔案成功後返回資料給前端
    res.json({res_code: '0'});
});
// 使用者可以讀取大頭貼
var picc;
router.use('/imgupload', express.static('imgupload'));
// router.get('/imgupload', function (req, res)  {

//     // res.sendFile(path.resolve( __dirname+"/../" + req.url) );
//     res.send("http://localhost/img/imgupload/ewqeqw-img1.jpg")
//     // res.sendFile( path.join( __dirname,'../imgupload/ewqeqw-img1.jpg' ) )  
    
// });
// 匯出模組（在 app.js 中引入）
module.exports = router;