-- --------------------------------------------------------
-- 主機:                           127.0.0.1
-- 伺服器版本:                        11.3.2-MariaDB - mariadb.org binary distribution
-- 伺服器作業系統:                      Win64
-- HeidiSQL 版本:                  12.6.0.6765
-- --------------------------------------------------------




DROP DATABASE IF EXISTS `gpt_database`;
CREATE DATABASE `gpt_database`;
USE `gpt_database`;





-- 原gpt_database資料表 --

CREATE TABLE IF NOT EXISTS `gpt_judge` (
  `gpt_response_id` int(11) NOT NULL AUTO_INCREMENT,
  `class` int(11) unsigned DEFAULT NULL,
  `session_range` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `student` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `short_question` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `short_anwser_question` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `anwser_explain` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gpt_response` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`gpt_response_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

CREATE TABLE IF NOT EXISTS `login` (
	`login_id` int(11) NOT NULL AUTO_INCREMENT,
	`username` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
	`password` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
	`email` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  	`isboss` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  	`session_id` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
	PRIMARY KEY (`login_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

CREATE TABLE IF NOT EXISTS `teach_upload` (
  `file_id` int(11) NOT NULL AUTO_INCREMENT,
  `file_path` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci NOT NULL,
  PRIMARY KEY (`file_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- 原gpt_database資料表 END --





-- 教師系統資料表(8/19) --

CREATE TABLE concept_lib
(
	concept_id INT NOT NULL AUTO_INCREMENT,
	concept_name text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
	PRIMARY KEY (concept_id),
	UNIQUE (concept_name)
);

CREATE TABLE class_lib
(
  class_id INT NOT NULL AUTO_INCREMENT,
  class_name text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (class_id)
);

CREATE TABLE exam_lib
(
  exam_id INT NOT NULL AUTO_INCREMENT,
  exam_type text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  start_time text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  end_time text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  week INT ,
  class_id INT NOT NULL,
  PRIMARY KEY (exam_id),
  FOREIGN KEY (class_id) REFERENCES class_lib(class_id)
);

CREATE TABLE question_lib
(
  question_id INT NOT NULL AUTO_INCREMENT,
  exam_type text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  content text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ,
  question_type text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  answer text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  degree text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  isVerified TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (question_id)
);

CREATE TABLE week_concept
(
  week_concept_id INT NOT NULL AUTO_INCREMENT,
  week INT NOT NULL,
  class_id INT NOT NULL,
  concept_id INT NOT NULL,
  PRIMARY KEY (week_concept_id),
  FOREIGN KEY (class_id) REFERENCES class_lib(class_id) ON DELETE CASCADE,
  FOREIGN KEY (concept_id) REFERENCES concept_lib(concept_id) ON DELETE CASCADE
);

CREATE TABLE choicequestion_detail
(
	detail_id INT NOT NULL AUTO_INCREMENT,
	option1 text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ,
	option2 text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ,
	option3 text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ,
	option4 text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ,
	answer_explain text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ,
	question_id INT NOT NULL,
	PRIMARY KEY (detail_id),
	FOREIGN KEY (question_id) REFERENCES question_lib(question_id) ON DELETE CASCADE
);

CREATE TABLE class_student
(
  class_student_id INT NOT NULL AUTO_INCREMENT,
  class_id INT NOT NULL,
  login_id INT NOT NULL,
  `group` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT 'A',
  PRIMARY KEY (class_student_id),
  FOREIGN KEY (class_id) REFERENCES class_lib(class_id) ON DELETE CASCADE,
  FOREIGN KEY (login_id) REFERENCES login(login_id) ON DELETE CASCADE
);

CREATE TABLE record_lib
(
	record_id INT NOT NULL AUTO_INCREMENT,
	record_date text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ,
	record_time text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ,
	login_id INT NOT NULL,
	record_action text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ,

	PRIMARY KEY (record_id),
	FOREIGN KEY (login_id) REFERENCES login(login_id) ON DELETE CASCADE
);

CREATE TABLE registry_lib
(
	registry_id INT NOT NULL AUTO_INCREMENT,
	`username` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  class_id INT NOT NULL,
	PRIMARY KEY (registry_id),
  FOREIGN KEY (class_id) REFERENCES class_lib(class_id)
);

CREATE TABLE question_concept
(
  question_concept_id INT NOT NULL AUTO_INCREMENT,
  question_id INT NOT NULL,
  concept_id INT NOT NULL,
  PRIMARY KEY (question_concept_id),
  FOREIGN KEY (question_id) REFERENCES question_lib(question_id) ON DELETE CASCADE,
  FOREIGN KEY (concept_id) REFERENCES concept_lib(concept_id) ON DELETE CASCADE
);

CREATE TABLE exam_question
(
  exam_question_id INT NOT NULL AUTO_INCREMENT,
  exam_id INT NOT NULL,
  question_id INT NOT NULL,
  PRIMARY KEY (exam_question_id),
  FOREIGN KEY (exam_id) REFERENCES exam_lib(exam_id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES question_lib(question_id) ON DELETE CASCADE
);

CREATE TABLE material_lib
(
	material_id INT NOT NULL AUTO_INCREMENT,
	material_name text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ,
	PRIMARY KEY (material_id)
);

CREATE TABLE material_concept
(
  material_concept_id INT NOT NULL AUTO_INCREMENT,
  material_id INT NOT NULL,
  concept_id INT NOT NULL,
  PRIMARY KEY (material_concept_id),
  FOREIGN KEY (material_id) REFERENCES material_lib(material_id) ON DELETE CASCADE,
  FOREIGN KEY (concept_id) REFERENCES concept_lib(concept_id) ON DELETE CASCADE
);

CREATE TABLE exam_question
(
  exam_question_id INT NOT NULL AUTO_INCREMENT,
  exam_id INT NOT NULL,
  question_id INT NOT NULL,
  PRIMARY KEY (exam_question_id),
  FOREIGN KEY (exam_id) REFERENCES exam_lib(exam_id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES question_lib(question_id) ON DELETE CASCADE
);

-- 教師系統資料表(8/19) END --





-- 練習WU(8/19) --



CREATE TABLE IF NOT EXISTS `test_answer` (
  `anwser_id` int(11) NOT NULL AUTO_INCREMENT,
  `class` int(11) unsigned DEFAULT NULL,
  `week` int(11) DEFAULT NULL,
  `degree` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `student` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  `student_anwser` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `score` int(11) DEFAULT NULL,
  `question_id_csv` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `anwser_date` datetime DEFAULT NULL,
  `total_score` int(11) DEFAULT NULL,
  PRIMARY KEY (`anwser_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- 傾印  資料表 gpt_database.practice_lib 結構
CREATE TABLE IF NOT EXISTS `practice_lib` (
  `practice_id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `class` int(10) DEFAULT NULL,
  `login_id` int(10) DEFAULT NULL,
  `score` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'N/A',
  `practice_date` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`practice_id`),
  KEY `FK_practice_lib_class_lib` (`class`),
  KEY `FK_practice_lib_login` (`login_id`),
  CONSTRAINT `FK_practice_lib_class_lib` FOREIGN KEY (`class`) REFERENCES `class_lib` (`class_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `FK_practice_lib_login` FOREIGN KEY (`login_id`) REFERENCES `login` (`login_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- 傾印  資料表 gpt_database.practice_week 結構
CREATE TABLE IF NOT EXISTS `practice_week` (
  `week_id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `practice_id` int(10) unsigned DEFAULT NULL,
  `week` int(10) unsigned DEFAULT NULL,
  PRIMARY KEY (`week_id`),
  KEY `FK_practice_week_practice_lib` (`practice_id`),
  CONSTRAINT `FK_practice_week_practice_lib` FOREIGN KEY (`practice_id`) REFERENCES `practice_lib` (`practice_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- 傾印  資料表 gpt_database.practice_answer 結構
CREATE TABLE IF NOT EXISTS `practice_answer` (
  `answer_id` int(11) NOT NULL AUTO_INCREMENT,
  `question_id` int(11) DEFAULT NULL,
  `student_answer` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `answer_time` float unsigned DEFAULT NULL,
  `isCorrect` tinyint(3) unsigned DEFAULT NULL,
  `practice_id` int(11) unsigned DEFAULT NULL,
  PRIMARY KEY (`answer_id`) USING BTREE,
  KEY `FK_practice_answer_practice_lib` (`practice_id`),
  CONSTRAINT `FK_practice_answer_practice_lib` FOREIGN KEY (`practice_id`) REFERENCES `practice_lib` (`practice_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT FK_practice_answer_question_lib FOREIGN KEY (question_id) REFERENCES question_lib (question_id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- 傾印  資料表 gpt_database.practice_text_answer 結構
CREATE TABLE IF NOT EXISTS `practice_text_answer` (
  `answer_id` int(11) unsigned NOT NULL AUTO_INCREMENT,
  `question_id` int(11) DEFAULT NULL,
  `student_answer` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gpt_answer` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gpt_explain` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `answer_time` float DEFAULT NULL,
  `practice_id` int(11) unsigned DEFAULT NULL,
  PRIMARY KEY (`answer_id`),
  KEY `FK_practice_text_answer_practice_lib` (`practice_id`),
  KEY `FK_practice_text_answer_question_lib` (`question_id`),
  CONSTRAINT `FK_practice_text_answer_practice_lib` FOREIGN KEY (`practice_id`) REFERENCES `practice_lib` (`practice_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `FK_practice_text_answer_question_lib` FOREIGN KEY (`question_id`) REFERENCES `question_lib` (`question_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- 傾印  資料表 gpt_database.practice_question 結構
CREATE TABLE IF NOT EXISTS `practice_question` (
  `id` int(11) unsigned NOT NULL AUTO_INCREMENT,
  `practice_id` int(11) unsigned DEFAULT NULL,
  `question_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK_practice_question_question_lib` (`question_id`),
  KEY `FK_practice_question_practice_lib` (`practice_id`),
  CONSTRAINT `FK_practice_question_practice_lib` FOREIGN KEY (`practice_id`) REFERENCES `practice_lib` (`practice_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `FK_practice_question_question_lib` FOREIGN KEY (`question_id`) REFERENCES `question_lib` (`question_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- 練習WU(8/19) END --





-- 後臺系統資料表 --

CREATE TABLE inquiry_lib
(
	inquiry_id INT NOT NULL AUTO_INCREMENT,
	title text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	content text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	createTime text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	student_isRead TINYINT(1) DEFAULT NULL,
	admin_isRead TINYINT(1) DEFAULT NULL,

	login_id INT NOT NULL,

	PRIMARY KEY (inquiry_id),
	FOREIGN KEY (login_id) REFERENCES login(login_id) ON DELETE CASCADE
);

CREATE TABLE inquiry_response
(
	response_id INT NOT NULL AUTO_INCREMENT,
	content text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	responseTime text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
	isAdmin TINYINT(1) DEFAULT NULL, -- 用於檢查該resonpse是管理員還是學生所回
	
	login_id INT NOT NULL,
	inquiry_id INT NOT NULL,

	PRIMARY KEY (response_id),
	FOREIGN KEY (login_id) REFERENCES login(login_id) ON DELETE CASCADE,
	FOREIGN KEY (inquiry_id) REFERENCES inquiry_lib(inquiry_id) ON DELETE CASCADE
);
-- -- 


-- 小幫手 --
CREATE TABLE IF NOT EXISTS `helper_conversation_record` (
  `conversation_id` int(11) NOT NULL AUTO_INCREMENT,
  `login_id` text DEFAULT NULL,
  `user_query` text DEFAULT NULL,
  `gpt_response` text DEFAULT NULL,
  `user_query_time` datetime DEFAULT NULL,
  `gpt_response_time` datetime DEFAULT NULL,
  PRIMARY KEY (`conversation_id`)
) ENGINE=InnoDB AUTO_INCREMENT=1 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
-- --


-- 測驗系統  --

CREATE TABLE IF NOT EXISTS `test_answer` (
  `answer_id` int(11) NOT NULL AUTO_INCREMENT,
  `question_id` int(11) DEFAULT NULL,
  `student_answer` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `answer_time` float unsigned DEFAULT NULL,
  `test_id` int(11) unsigned DEFAULT NULL,
  PRIMARY KEY (`answer_id`) USING BTREE,
  KEY `FK_practice_answer_question_lib` (`question_id`) USING BTREE,
  KEY `FK_practice_answer_practice_lib` (`test_id`) USING BTREE,
  CONSTRAINT `FK_test_answer_test_lib` FOREIGN KEY (`test_id`) REFERENCES `test_lib` (`test_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `test_answer_ibfk_2` FOREIGN KEY (`question_id`) REFERENCES `question_lib` (`question_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=117 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci ROW_FORMAT=DYNAMIC;


CREATE TABLE IF NOT EXISTS `test_lib` (
  `test_id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `class` int(10) DEFAULT NULL,
  `login_id` int(10) DEFAULT NULL,
  `score` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT 'N/A',
  `test_date` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `exam_id` int(11) DEFAULT NULL,
  PRIMARY KEY (`test_id`) USING BTREE,
  KEY `FK_practice_lib_class_lib` (`class`) USING BTREE,
  KEY `FK_practice_lib_login` (`login_id`) USING BTREE,
  KEY `FK_test_lib_exam_lib` (`exam_id`),
  CONSTRAINT `FK_test_lib_exam_lib` FOREIGN KEY (`exam_id`) REFERENCES `exam_lib` (`exam_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `test_lib_ibfk_1` FOREIGN KEY (`class`) REFERENCES `class_lib` (`class_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `test_lib_ibfk_2` FOREIGN KEY (`login_id`) REFERENCES `login` (`login_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=194 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci ROW_FORMAT=DYNAMIC;


CREATE TABLE IF NOT EXISTS `test_text_answer` (
  `answer_id` int(11) unsigned NOT NULL AUTO_INCREMENT,
  `question_id` int(11) DEFAULT NULL,
  `student_answer` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gpt_answer` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gpt_explain` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `answer_time` float DEFAULT NULL,
  `test_id` int(11) unsigned DEFAULT NULL,
  PRIMARY KEY (`answer_id`) USING BTREE,
  KEY `FK_practice_text_answer_question_lib` (`question_id`) USING BTREE,
  KEY `FK_practice_text_answer_practice_lib` (`test_id`) USING BTREE,
  CONSTRAINT `FK_test_text_answer_test_lib` FOREIGN KEY (`test_id`) REFERENCES `test_lib` (`test_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `test_text_answer_ibfk_2` FOREIGN KEY (`question_id`) REFERENCES `question_lib` (`question_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=43 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci ROW_FORMAT=DYNAMIC;

-- --


-- 建立資料(原gpt_database) --

REPLACE INTO `login` (`login_id`, `email`, `password`, `username`, `isboss`, `session_id`) VALUES
	-- id=1 => 7113000000
	-- id=2 => 7113056145
  -- id=3 => 7113056031
  -- id=4 => 7113056119
  -- id=5 => 7112056097
	(1, NULL, '123456', 'opYgmOXNiVBkeTfEQstMqQ==', '使用者', 'NOT Login'),
  	(2, NULL, '111111', 'yIf+GC10r/in0jXeN0MNCg==', '管理員', 'NOT Login'),
  (3, NULL, '123456', 'K8SSo4uIsOCwJBcZnrhw3A==', '管理員', 'NOT Login'),
  (4, NULL, '111111', 'EyMc6IgVmE4SuW6n3dGclQ==', '管理員', 'NOT Login'),
  (5, NULL, '111111', '2xhB1CBMNaNwNGAKRstjEg==', '管理員', 'NOT Login');
-- 建立資料(原gpt_database) END --





-- 建立資料(教師系統)

REPLACE INTO `class_lib` (`class_id`, `class_name`) VALUES
	(1, '電腦視覺'),
	(2, '自然語言處理'),
	(3, '組合語言');

REPLACE INTO `concept_lib` (`concept_id`, `concept_name`) VALUES
  (1, 'default'),
  (2, 'Callbacks'),
  (3, 'Challenges in Computer Vision'),
  (4, 'DenseNet'),
  (5, 'Deep Learning'),
  (6, 'CNN Efficiency');

REPLACE INTO `exam_lib` (`exam_id`, `exam_type`, `start_time`, `end_time`, `week`, `class_id`) VALUES
	(1, '練習', '1739211364000', '1739902565000', 1, 1);

REPLACE INTO `question_lib` (`question_id`, `exam_type`, `content`, `question_type`, `answer`, `degree`, `isVerified`) VALUES
  (1, '練習', 'EarlyStopping Callback 的主要功能是什麼？', '選擇題', 'B', '簡單', 1),
  (2, '練習', 'ModelCheckpoint Callback 的主要功能是什麼？', '選擇題', 'B', '簡單', 1),
  (3, '練習', '在電腦視覺中，以下哪種技術最適合用於圖像分割(將圖像中的物體從背景中分離出來)？ ', '選擇題', 'D', '簡單', 1),
  (4, '練習', '資料探索是視覺任務的重要一步，它有助於我們了解資料的特徵和分布。在探索CIFAR10資料集時，通常會執行哪些操作？ ', '選擇題', 'D', '簡單', 1),
  (5, '練習', '在開始視覺任務之前，通常需要對資料進行一系列的預處理操作，以確保它們適合輸入到模型中。這些預處理的步驟通常包括哪些什麼？ ', '選擇題', 'A', '簡單', 1),
  (6, '練習', '在視覺任務中，為了測試模型的性能，通常會使用測試資料集來評估模型的準確度。測試資料集通常包括哪些特徵？ ', '選擇題', 'B', '簡單', 1),
  (7, '練習', '電腦視覺技術在人工智慧中扮演著「眼」的角色，藉由辨識及處理影像資料所得出的資訊，可以發展更多有價值的應用。請問下列哪一種不為常見電腦視覺技術的應用之一？', '選擇題', 'B', '簡單', 1),
  (8, '練習', '相較於傳統的全連接網路，卷積神經網路 (CNN) 在處理圖像資料時有哪項主要優勢？', '選擇題', 'B', '簡單', 1),
  (9, '練習', '在設計和訓練 CNN 模型時，為了提高計算效率，最常用的策略是什麼？', '選擇題', 'B', '簡單', 1),
  (10, '練習', '在訓練 CNN 模型時，哪一種方法可以有效防止模型過擬合並提升訓練效率？', '選擇題', 'B', '簡單', 1),
  (11, '練習', 'Autoencoders 在數據壓縮中如何處理相關特徵？', '簡答題', 'Autoencoders 通過瓶頸層限制資訊量，強制模型學習輸入數據中的相關特徵，去除冗餘訊息以實現壓縮', '簡單', 1),
  (12, '練習', 'Autoencoders 的局限有哪些?', '簡答題', '有損性壓縮、數據特定性', '簡單', 1);

REPLACE INTO `choicequestion_detail` (`detail_id`, `option1`, `option2`, `option3`, `option4`, `answer_explain`, `question_id`) VALUES
  (1, '增加學習率來加快訓練。', '根據驗證集的表現提前停止訓練。', '隨機選擇訓練數據樣本。', '儲存每一個 Epoch 的模型。', 'EarlyStopping 會在驗證損失或其他指定指標不再改善時提前停止訓練，從而避免過擬合並節省計算資源。', 1),
  (2, '保存每個訓練批次的模型。', '儲存最佳權重的模型版本。', '減少模型的參數數量。', '自動生成新的數據樣本。', 'ModelCheckpoint 用來在訓練過程中自動保存模型的最佳權重，以便後續使用或部署。', 2),
  (3, '特徵提取', '監督學習', '目標檢測', '像素級分類', '暫無解析', 3),
  (4, '計算每個類別的圖像數量 ', '視覺化一些圖像範例 ', '驗證數據集的模型標籤是否正確 ', '所有以上的操作', '暫無解析', 4),
  (5, '通過將圖像大小調整為相同尺寸來標準化輸入數據', '刪除所有圖像中的顏色通道(channels)，只保留灰階影像', '應用高斯模糊來降低圖像的噪聲', '將所有圖像轉換為文本格式以進行模型訓練', '暫無解析', 5),
  (6, '與訓練數據集相同的圖像和標籤 ', '未在訓練數據集中出現的新圖像和標籤 ', '不包含標籤訊息的圖像 ', '只包含模糊圖像的數據', '暫無解析', 6),
  (7, '停車場用的車牌辨識系統 ', 'Youtube的自動字幕產生器 ', '無人商店自動結帳 ', 'iPhone上的Face ID', '暫無解析', 7),
  (8, 'CNN的結構允許它自動學習圖像裡的特徵，而全連接網路沒有辦法。 ', '由於卷積操作，CNN通常具有更少的參數，使訓練更加高效。', 'CNN需要更多的計算資源。', 'CNN只適用於小型圖像資料。', '由於卷積操作，CNN通常具有更少的參數，使訓練更加高效。', 8),
  (9, '增加卷積核 (filter) 的大小，使模型能夠一次處理更多的數據', '使用更大的卷積步幅 (stride) 和最大池化 (Max Pooling) 來減少特徵圖的大小', '減少卷積層的數量，並增加全連接層的數量，以提升運算速度', '將特徵圖的 depth (深度) 減少到 1，使得計算量最小', 'A 是錯誤的，增加卷積核大小會導致運算量增加，可能降低效率。 C 錯誤，全連接層通常具有更多參數，過多使用可能導致運算量變大，減少效率。 D 錯誤，depth 代表了卷積中的通道數，減少到 1 通常會損失大量的特徵信息，而這並不是提高效率的常見做法。', 9),
  (10, '增加卷積層的數量，使模型變得更深', '使用 Dropout 技術，隨機丟棄部分神經元來防止過擬合', '將卷積層中的所有激活函數替換為 Sigmoid 函數', '增加 mini-batch 的大小，讓模型更輕鬆地找到全局最小值', '暫無解析', 10);

REPLACE INTO `question_concept` (`question_concept_id`, `question_id`, `concept_id`) VALUES
  (1, 1, 2),
  (2, 2, 2),
  (3, 3, 3),
  (4, 4, 3),
  (5, 5, 3),
  (6, 6, 3),
  (7, 7, 3),
  (8, 8, 6),
  (9, 9, 6),
  (10, 10, 6),
  (11, 11, 6),
  (12, 12, 6);

  REPLACE INTO `exam_question` (`exam_question_id`, `exam_id`, `question_id`) VALUES
  (1, 1, 11),
  (2, 1, 12);