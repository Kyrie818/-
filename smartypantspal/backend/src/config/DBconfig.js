var config = {
  port: "3306", // 連接阜號
  host: 'host.docker.internal', // 主機名稱 
  // host: 'localhost ', // 主機名稱 
  // host: '127.0.0.1', // 主機名稱 
  // user: "root", // 用戶名稱
  // password: "", // 資料庫密碼
  user: "admin", // 用戶名稱
  password: "209balsdiA", // 資料庫密碼
  database: "gpt_database", // 資料庫名稱
  connectionLimit: 50 //連線池限制
};

module.exports = config; //模組匯出
