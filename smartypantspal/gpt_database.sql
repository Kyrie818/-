-- --------------------------------------------------------
-- 主機:                           127.0.0.1
-- 伺服器版本:                        11.3.2-MariaDB - mariadb.org binary distribution
-- 伺服器作業系統:                      Win64
-- HeidiSQL 版本:                  12.6.0.6765
-- --------------------------------------------------------




-- 傾印 gpt_database 的資料庫結構
CREATE DATABASE IF NOT EXISTS `gpt_database` /*!40100 DEFAULT CHARACTER SET latin1 COLLATE latin1_swedish_ci */;
USE `gpt_database`;

-- 教師系統資料表(8/19) --

CREATE TABLE concept_lib
(
	concept_id INT NOT NULL AUTO_INCREMENT,
	concept_name text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ,
	PRIMARY KEY (concept_id)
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
  start_time DATE ,
  end_time DATE ,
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
  concept_id INT NOT NULL,
  PRIMARY KEY (question_id),
  FOREIGN KEY (concept_id) REFERENCES concept_lib(concept_id) ON DELETE CASCADE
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

CREATE TABLE choiceQuestion_detail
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

-- 教師系統資料表(8/19) END --


-- 練習WU(8/19) --

CREATE TABLE IF NOT EXISTS `practice_answer` (
  `practice_id` int(11) NOT NULL AUTO_INCREMENT,
  `class` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `week` int(10) unsigned DEFAULT NULL,
  `student` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `question_id` int(11) DEFAULT NULL,
  `student_answer` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `answer_time` float unsigned DEFAULT NULL,
  `answer_date` datetime DEFAULT NULL,
  PRIMARY KEY (`practice_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=160 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- 練習WU(8/19) END--


-- 傾印  資料表 gpt_database.gpt_judge 結構
CREATE TABLE IF NOT EXISTS `gpt_judge` (
  `gpt_response_id` int(11) NOT NULL AUTO_INCREMENT,
  `class` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `session_range` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `student` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `short_question` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `short_anwser_question` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `anwser_explain` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gpt_response` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`gpt_response_id`)
) ENGINE=InnoDB AUTO_INCREMENT=260 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- 正在傾印表格  gpt_database.gpt_judge 的資料：~6 rows (近似值)
REPLACE INTO `gpt_judge` (`gpt_response_id`, `class`, `session_range`, `student`, `short_question`, `short_anwser_question`, `anwser_explain`, `gpt_response`) VALUES
	(254, 'CV', 'session1', '7112056097', '模型在訓練數據上表現很好，但在測試數據上表現差，這是___引起的,___在訓練數據上表現很好，但在測試數據上表現差，這是過擬合引起的', 'Unfilled,Unfilled', 'explain: 這種情況通常是由於模型過度擬合（Overfitting）引起的。過度擬合發生時，模型學習到了訓練數據中的細節和噪聲，而未能從中抽象出足夠的通用規律來良好地適應新的、未見過的數據。因此，雖然模型在訓練數據上表現出色，但在測試數據上則表現不佳。,explain: 過擬合發生在模型過度學習訓練數據的特定細節和噪聲，而未能從這些數據中抽象出足夠的通用模式。因此，當模型遇到新的、未見過的數據時，它的表現會變得較差。這是因為該模型主要是調整和優化以適應訓練數據，而不是學習可以廣泛應用於其他數據的通用規則。', '錯誤,錯誤'),
	(255, 'CV', 'session1', '7112056097', '模型在訓練數據上表現很好，但在測試數據上表現差，這是___引起的,___在訓練數據上表現很好，但在測試數據上表現差，這是過擬合引起的', '456,123', 'explain: 当模型在训练数据上表现很好，但在测试数据上表现差，这通常是由于过拟合（overfitting）引起的。过拟合发生时，模型过于复杂，以至于它非常精确地学习了训练数据中的细节和噪声，而这些细节和噪声并不适用于新的、未见过的数据。因此，尽管模型在训练集上的表现很好，但它在处理新的测试集时却无法达到同样的效果。,explain: 當一個模型在訓練數據上表現很好，但在測試數據上表現較差時，這通常是過擬合（overfitting）的現象。過擬合發生時，模型過度學習訓練數據中的細節和噪音，導致它無法有效地泛化到新的、未見過的數據上。这意味着模型对训练数据的特定特征和模式过于敏感，而这些特征和模式可能在新的测试数据中并不适用或不那么突出。', '錯誤,錯誤'),
	(256, 'CV', 'session1', '7112056097', '模型在訓練數據上表現很好，但在測試數據上表現差，這是___引起的,___在訓練數據上表現很好，但在測試數據上表現差，這是過擬合引起的', '456,123', 'explain: 答案應該是 "過擬合"。過擬合是指模型在訓練數據上學習得太好，以至於將訓練數據的隨機誤差或無關特性也學習進去，導致模型在新的、未見過的數據上表現不佳。這通常發生在模型過於複雜，學習能力過強，而訓練數據量不足的情況下。,explain: 當一個模型在訓練數據上表現很好但在測試數據上表現差，這通常意味著模型發生了過擬合（overfitting）。過擬合是指模型過度學習訓練數據中的細節和噪聲，而未能從數據中抽象出足夠通用的規律，導致其在新的、未見過的數據上表現不佳。这种现象说明模型的泛化能力不强。', '錯誤,錯誤'),
	(257, 'CV', 'session1', '7112056097', '模型在訓練數據上表現很好，但在測試數據上表現差，這是___引起的,___在訓練數據上表現很好，但在測試數據上表現差，這是過擬合引起的', '555,444', 'explain: 答案應該是“過擬合”(overfitting)。過擬合是指模型在訓練數據上學習得太好，以至於將訓練數據中的隨機波動和噪聲也學習了進去，導致模型泛化能力差，無法在新的、未見過的數據上進行有效的預測。,explain: 當一個模型在訓練數據上表現很好，但在測試數據上表現差，這通常意味著模型發生了過擬合。過擬合是指模型過度學習訓練數據的細節和噪聲，而無法有效地推廣到新的、未見過的數據。這種情況下，模型對訓練數據的特定特徵過於敏感，導致其泛化能力下降。', '錯誤,錯誤'),
	(258, 'CV', 'session1', '7112056097', '模型在訓練數據上表現很好，但在測試數據上表現差，這是___引起的,___在訓練數據上表現很好，但在測試數據上表現差，這是過擬合引起的', '222,111', 'explain: 答案應該是“過擬合”(overfitting)。過擬合是指模型在訓練數據上學習得太好，以至於學到了訓練數據中的噪聲和細節，而不是只學習到通用的模式。這導致模型在新的、未見過的數據（即測試數據）上表現不佳。過擬合通常發生在模型過於複雜或訓練時間過長時。,explain: 過擬合（overfitting）發生於模型過度學習訓練數據的細節和噪音，以至於它在新的、未見過的數據上表現不佳。這意味著模型在訓練數據上可能表現出極高的準確度，但在測試數據或實際應用中則表現不佳，因為它無法有效泛化。', '錯誤,錯誤'),
	(259, 'CV', 'session1', '7112056097', '模型在訓練數據上表現很好，但在測試數據上表現差，這是___引起的,___在訓練數據上表現很好，但在測試數據上表現差，這是過擬合引起的', '555,666', 'explain: 此情況通常是由於過度擬合（overfitting）所引起的。過度擬合發生時，模型在訓練數據上學習得太好，以至於學到了訓練數據中的隨機噪聲和特異點，而不僅僅是一般化的趨勢。因此，當模型應用於未見過的測試數據時，其表現通常會下降，因為它無法有效地推廣到新數據上。,explain: 過擬合（overfitting）現象指的是模型在訓練數據上學習得太好，以至於學到了訓練數據中的噪聲和細節，而無法泛化到新的、未見過的數據上。這意味著當模型遇到測試數據時，其表現通常會下降，因為它主要適應了訓練數據的特定特徵而非學習到更普遍的、可應用於其他數據的模式。', '錯誤,錯誤');

-- 傾印  資料表 gpt_database.login 結構
CREATE TABLE IF NOT EXISTS `login` (
  `login_id` int(11) NOT NULL AUTO_INCREMENT,
  `email` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  `password` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  `username` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  `isboss` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  `session_id` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  PRIMARY KEY (`login_id`)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- 正在傾印表格  gpt_database.login 的資料：~27 rows (近似值)
REPLACE INTO `login` (`login_id`, `email`, `password`, `username`, `isboss`, `session_id`) VALUES
	(1, 'qqq', '123', 'asds', '管理員', NULL),
	(2, 'a', '1', 'a', '管理員', 'nvBs0ng6BeNjiHwcYXkeiVZij55vOOEM'),
	(3, '7112056019', '1', '7112056019', '管理員', NULL),
	(4, 'q', 'a', '71120560199', '管理員', '_kZ4cLWqwAhQMDo4qWrAZmtiBTsqVuh8'),
	(5, 'dasd', 'adas', 'awsdas', '使用者', 'NOT Login'),
	(6, 'qqqee', 'www', '12312313', '使用者', '9qd0VVIHhQ3PSEd8ycTp4KWUa6SE7x41'),
	(7, 'qwqw', 'eee', '123123123', '使用者', 'NOT Login'),
	(8, '4qqq', 'we', 'gsdff', '使用者', 'NOT Login'),
	(9, 'ss', 'sd', 'vadasd', '使用者', NULL),
	(10, 'rrr', 'ww', 'qwe', '使用者', NULL),
	(11, 'ff', 'ss', 'qweqwe', '使用者', NULL),
	(12, '9', '9', '9', NULL, '-x3Yo8tA4u8i9LNwuXenRm3uoi9jtfpA'),
	(16, '123@', '$2b$10$LDdTS8cPIzXpXjkUNEPSYuOX4DgRD70aIPdInxprMpKTHXnfA5D/q', '123', '使用者', 'dIshJS06cEPBrchs2IJliTBK24CV4Pzi'),
	(17, '456@', '$2b$10$3e/R77VqwnEy6wIXxHzpsub0YWHCjfEpFr6sY9YIR4I14vi85BTGO', '456', '使用者', NULL),
	(18, '456789@', '$2b$10$Gm6hsFuqusIApHSYAxqBbetFSBA03QXT.IPy9ipU5TG3t5auA2Ywm', '456789', '使用者', 'NOT Login'),
	(19, '1', '1', '1', '使用者', 'NOT Login'),
	(20, '7112056', '2', '2', '使用者', 'NOT Login'),
	(21, NULL, '123456', '7112056097', '使用者', 'oXxnYkpHpnEnqPnbjqL4aCRC5JuMmBdM'),
	(22, NULL, '000000', '7112000000', '使用者', 'NOT Login'),
	(23, NULL, 'aa880818', '7112056092', '使用者', 'NOT Login'),
	(24, NULL, '123456', '7123456789', '使用者', 'NOT Login'),
	(25, NULL, '123456', '7654132987', '使用者', 'NOT Login'),
	(26, NULL, '111111', '7111111111', '使用者', 'NOT Login'),
	(27, NULL, '123456', '7112056099', '使用者', 'NOT Login'),
	(28, NULL, '123456', '7123456788', '使用者', 'EngNjdhxx3Bh2ept4nqYDr1EQYGhONzG'),
	(29, NULL, '123456', '7112054090', '使用者', 'NOT Login'),
	(30, NULL, '123456', '7112054091', '使用者', 'hsvgo5Vr0BtAPfI-hjFladk_JVrLa_YN');

-- 傾印  資料表 gpt_database.pred_question 結構
CREATE TABLE IF NOT EXISTS `pred_question` (
  `question_id` int(11) NOT NULL AUTO_INCREMENT,
  `class` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `question_type` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `class_range` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `degree` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `anwser` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `use_type` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `start_time` datetime DEFAULT NULL,
  `explain` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `end_time` datetime DEFAULT NULL,
  PRIMARY KEY (`question_id`)
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- 正在傾印表格  gpt_database.pred_question 的資料：~7 rows (近似值)
REPLACE INTO `pred_question` (`question_id`, `class`, `question_type`, `class_range`, `degree`, `content`, `anwser`, `use_type`, `start_time`, `explain`, `end_time`) VALUES
	(1, 'CV', '選擇題', '第一周', '容易', '下列哪一個符合梯度下降的意義,A.使所有圖像都有相同的解析度,B.幫助模型的訓練收斂得更快,C.使模型可以只處理黑白圖像,D.使所有圖像都有相同的尺寸', 'B', '練習', '2024-01-09 00:00:00', '因為愛', '2024-08-30 14:25:00'),
	(2, 'CV', '選擇題', '第一周', '容易', '下列哪一個符合卷積的意義,A.提取特徵,B.減少參數量,C.幫助模型收斂,D.固定學習率', '提取特徵', 'session1', '2024-01-09 00:00:00', '所以愛', '2024-08-30 14:25:00'),
	(3, 'CV', '選擇題', '第二周', '容易', '下列哪一個符合池化的意義,A.使所有圖像都有相同的解析度,B.幫助模型的訓練收斂得更快,C.使模型可以只處理黑白圖像,D.使所有圖像都有相同的尺寸', 'C', '練習', '2024-01-10 00:00:00', '放開手', '2024-08-30 14:25:00'),
	(4, 'CV', '簡答題', '第一周', '容易', '模型在訓練數據上表現很好，但在測試數據上表現差，這是___引起的', 'Overfitting,overfitting,過擬合', 'session1', '2024-01-09 00:00:00', '', '2024-08-30 14:25:00'),
	(5, 'CV', '選擇題', '第一周', '容易', '在電腦視覺中為甚麼做資料正規化,A.使所有圖像都有相同的解析度,B.幫助模型的訓練收斂得更快,C.使模型可以只處理黑白圖像,D.使所有圖像都有相同的尺寸', '幫助模型的訓練收斂得更快', 'session1', '2024-01-11 00:00:00', '直到夢想到手', '2024-08-30 14:25:00'),
	(6, 'CV', '簡答題', '第一周', '容易', '___在訓練數據上表現很好，但在測試數據上表現差，這是過擬合引起的', '模型,Model,model', 'session1', '2024-01-09 00:00:00', '', '2024-08-30 14:25:00'),
	(7, 'CV', '選擇題', '第一周', '容易', 'What is the main purpose of removing stopwords during text preprocessing?,A.To reduce dimensionality,B.To improve model performance,C.To enhance interpretability,D.All of the above ', 'All of the above', 'session2', '2024-01-09 00:00:00', 'Removing stopwords helps in reducing noise, improving model performance, and enhancing interpretability.', '2024-08-30 14:25:00');

-- 傾印  資料表 gpt_database.test_anwser 結構
CREATE TABLE IF NOT EXISTS `test_anwser` (
  `anwser_id` int(11) NOT NULL AUTO_INCREMENT,
  `class` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `session_range` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `degree` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `student` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  `student_anwser` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `score` int(11) DEFAULT NULL,
  `question_id_csv` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `anwser_date` datetime DEFAULT NULL,
  `total_score` int(11) DEFAULT NULL,
  PRIMARY KEY (`anwser_id`)
) ENGINE=InnoDB AUTO_INCREMENT=215 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;


-- 傾印  資料表 gpt_database.teach_upload 結構
CREATE TABLE IF NOT EXISTS `teach_upload` (
  `file_id` int(11) NOT NULL AUTO_INCREMENT,
  `file_path` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci NOT NULL,
  PRIMARY KEY (`file_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- 正在傾印表格  gpt_database.teach_upload 的資料：~0 rows (近似值)





-- 建立資料(教師系統)

REPLACE INTO `class_lib` (`class_id`, `class_name`) VALUES
	(1, '電腦視覺'),
	(2, '自然語言處理');

REPLACE INTO `concept_lib` (`concept_id`, `concept_name`) VALUES
	(1, 'default'),
	(2, '概念a'),
	(3, '概念b');

REPLACE INTO `question_lib` (`question_id`, `exam_type`,  `question_type`, `concept_id`, `degree`, `content`, `answer`) VALUES
	(1, '練習', '選擇題', 1, '容易', '下列哪一個符合梯度下降的意義?', 'B'),
	(2, '測驗', '選擇題', 1, '容易', '下列哪一個符合卷積的意義?', 'A'),
	(3, '測驗', '選擇題', 1, '容易', '下列哪一個符合池化的意義?', 'C'),
	(4, '練習', '選擇題', 1, '容易', '在電腦視覺中為甚麼做資料正規化?', 'B'),
	(5, '練習', '簡答題', 2, '普通', '簡答題測試?', NULL),
	(6, '測驗', '選擇題', 1, '容易', '下列哪一個的意義意義意義??', 'D');

REPLACE INTO `choiceQuestion_detail` (`detail_id`, `option1`, `option2`, `option3`, `option4`, `answer_explain`, `question_id`) VALUES
	(1, '1', '2', '3', '4', '因為愛', 1),
	(2, '提取特徵', '減少參數量', '幫助模型收斂', '固定學習率', '所以愛', 2),
	(3, '1', '2', '3', '4', '直到夢想到手', 3),
	(4, '使所有圖像都有相同的解析度', '幫助模型的訓練收斂得更快', '使模型可以只處理黑白圖像', '使所有圖像都有相同的尺寸', '放開手', 4),
	(5, '1', '2', '3', '4', 'Removing stopwords helps in reducing noise, improving model performance, and enhancing interpretability.', 6);

REPLACE INTO `week_concept` (`week_concept_id`, `week`, `class_id`, `concept_id`) VALUES
	(1, 1, 1, 2),
	(2, 3, 1, 3),
	(3, 3, 1, 3);



