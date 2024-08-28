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
  `class` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `session_range` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `student` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `short_question` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `short_anwser_question` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `anwser_explain` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gpt_response` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`gpt_response_id`)
) ENGINE=InnoDB AUTO_INCREMENT=260 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

CREATE TABLE IF NOT EXISTS `login` (
  `login_id` int(11) NOT NULL AUTO_INCREMENT,
  `email` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  `password` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  `username` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  `isboss` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  `session_id` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  PRIMARY KEY (`login_id`)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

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
  start_time datetime ,
  end_time datetime ,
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

CREATE TABLE class_student
(
  class_student_id INT NOT NULL AUTO_INCREMENT,
  class_id INT NOT NULL,
  login_id INT NOT NULL,
  PRIMARY KEY (class_student_id),
  FOREIGN KEY (class_id) REFERENCES class_lib(class_id) ON DELETE CASCADE,
  FOREIGN KEY (login_id) REFERENCES login(login_id) ON DELETE CASCADE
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

CREATE TABLE IF NOT EXISTS `test_anwser` (
  `anwser_id` int(11) NOT NULL AUTO_INCREMENT,
  `class` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `week` int(11) DEFAULT NULL,
  `degree` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `student` text CHARACTER SET utf8mb3 COLLATE utf8mb3_german2_ci DEFAULT NULL,
  `student_anwser` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `score` int(11) DEFAULT NULL,
  `question_id_csv` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `anwser_date` datetime DEFAULT NULL,
  `total_score` int(11) DEFAULT NULL,
  PRIMARY KEY (`anwser_id`)
) ENGINE=InnoDB AUTO_INCREMENT=215 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

-- 練習WU(8/19) END --





-- 建立資料(原gpt_database) --

REPLACE INTO `gpt_judge` (`gpt_response_id`, `class`, `session_range`, `student`, `short_question`, `short_anwser_question`, `anwser_explain`, `gpt_response`) VALUES
	(254, 'CV', 'session1', '7112056097', '模型在訓練數據上表現很好，但在測試數據上表現差，這是___引起的,___在訓練數據上表現很好，但在測試數據上表現差，這是過擬合引起的', 'Unfilled,Unfilled', 'explain: 這種情況通常是由於模型過度擬合（Overfitting）引起的。過度擬合發生時，模型學習到了訓練數據中的細節和噪聲，而未能從中抽象出足夠的通用規律來良好地適應新的、未見過的數據。因此，雖然模型在訓練數據上表現出色，但在測試數據上則表現不佳。,explain: 過擬合發生在模型過度學習訓練數據的特定細節和噪聲，而未能從這些數據中抽象出足夠的通用模式。因此，當模型遇到新的、未見過的數據時，它的表現會變得較差。這是因為該模型主要是調整和優化以適應訓練數據，而不是學習可以廣泛應用於其他數據的通用規則。', '錯誤,錯誤'),
	(255, 'CV', 'session1', '7112056097', '模型在訓練數據上表現很好，但在測試數據上表現差，這是___引起的,___在訓練數據上表現很好，但在測試數據上表現差，這是過擬合引起的', '456,123', 'explain: 当模型在训练数据上表现很好，但在测试数据上表现差，这通常是由于过拟合（overfitting）引起的。过拟合发生时，模型过于复杂，以至于它非常精确地学习了训练数据中的细节和噪声，而这些细节和噪声并不适用于新的、未见过的数据。因此，尽管模型在训练集上的表现很好，但它在处理新的测试集时却无法达到同样的效果。,explain: 當一個模型在訓練數據上表現很好，但在測試數據上表現較差時，這通常是過擬合（overfitting）的現象。過擬合發生時，模型過度學習訓練數據中的細節和噪音，導致它無法有效地泛化到新的、未見過的數據上。这意味着模型对训练数据的特定特征和模式过于敏感，而这些特征和模式可能在新的测试数据中并不适用或不那么突出。', '錯誤,錯誤'),
	(256, 'CV', 'session1', '7112056097', '模型在訓練數據上表現很好，但在測試數據上表現差，這是___引起的,___在訓練數據上表現很好，但在測試數據上表現差，這是過擬合引起的', '456,123', 'explain: 答案應該是 "過擬合"。過擬合是指模型在訓練數據上學習得太好，以至於將訓練數據的隨機誤差或無關特性也學習進去，導致模型在新的、未見過的數據上表現不佳。這通常發生在模型過於複雜，學習能力過強，而訓練數據量不足的情況下。,explain: 當一個模型在訓練數據上表現很好但在測試數據上表現差，這通常意味著模型發生了過擬合（overfitting）。過擬合是指模型過度學習訓練數據中的細節和噪聲，而未能從數據中抽象出足夠通用的規律，導致其在新的、未見過的數據上表現不佳。这种现象说明模型的泛化能力不强。', '錯誤,錯誤'),
	(257, 'CV', 'session1', '7112056097', '模型在訓練數據上表現很好，但在測試數據上表現差，這是___引起的,___在訓練數據上表現很好，但在測試數據上表現差，這是過擬合引起的', '555,444', 'explain: 答案應該是“過擬合”(overfitting)。過擬合是指模型在訓練數據上學習得太好，以至於將訓練數據中的隨機波動和噪聲也學習了進去，導致模型泛化能力差，無法在新的、未見過的數據上進行有效的預測。,explain: 當一個模型在訓練數據上表現很好，但在測試數據上表現差，這通常意味著模型發生了過擬合。過擬合是指模型過度學習訓練數據的細節和噪聲，而無法有效地推廣到新的、未見過的數據。這種情況下，模型對訓練數據的特定特徵過於敏感，導致其泛化能力下降。', '錯誤,錯誤'),
	(258, 'CV', 'session1', '7112056097', '模型在訓練數據上表現很好，但在測試數據上表現差，這是___引起的,___在訓練數據上表現很好，但在測試數據上表現差，這是過擬合引起的', '222,111', 'explain: 答案應該是“過擬合”(overfitting)。過擬合是指模型在訓練數據上學習得太好，以至於學到了訓練數據中的噪聲和細節，而不是只學習到通用的模式。這導致模型在新的、未見過的數據（即測試數據）上表現不佳。過擬合通常發生在模型過於複雜或訓練時間過長時。,explain: 過擬合（overfitting）發生於模型過度學習訓練數據的細節和噪音，以至於它在新的、未見過的數據上表現不佳。這意味著模型在訓練數據上可能表現出極高的準確度，但在測試數據或實際應用中則表現不佳，因為它無法有效泛化。', '錯誤,錯誤'),
	(259, 'CV', 'session1', '7112056097', '模型在訓練數據上表現很好，但在測試數據上表現差，這是___引起的,___在訓練數據上表現很好，但在測試數據上表現差，這是過擬合引起的', '555,666', 'explain: 此情況通常是由於過度擬合（overfitting）所引起的。過度擬合發生時，模型在訓練數據上學習得太好，以至於學到了訓練數據中的隨機噪聲和特異點，而不僅僅是一般化的趨勢。因此，當模型應用於未見過的測試數據時，其表現通常會下降，因為它無法有效地推廣到新數據上。,explain: 過擬合（overfitting）現象指的是模型在訓練數據上學習得太好，以至於學到了訓練數據中的噪聲和細節，而無法泛化到新的、未見過的數據上。這意味著當模型遇到測試數據時，其表現通常會下降，因為它主要適應了訓練數據的特定特徵而非學習到更普遍的、可應用於其他數據的模式。', '錯誤,錯誤');

REPLACE INTO `login` (`login_id`, `email`, `password`, `username`, `isboss`, `session_id`) VALUES
	(1, NULL, '123456', '7112056097', '使用者', 'NOT Login'),
	(2, NULL, '000000', '7112000000', '使用者', 'NOT Login'),
	(3, NULL, 'aa880818', '7112056092', '使用者', 'NOT Login'),
	(4, NULL, '123456', '7123456789', '使用者', 'NOT Login'),
	(5, NULL, '123456', '7654132987', '使用者', 'NOT Login'),
	(6, NULL, '111111', '7111111111', '使用者', 'NOT Login'),
	(7, NULL, '123456', '7112056099', '使用者', 'NOT Login'),
	(8, NULL, '123456', '7123456788', '使用者', 'NOT Login'),
	(9, NULL, '123456', '7112054090', '使用者', 'NOT Login'),
	(10, NULL, '123456', '7112054091', '使用者', 'NOT Login'),
  (11, NULL, '111111', '7113056145', '管理員', 'NOT Login');

-- 建立資料(原gpt_database) END --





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

REPLACE INTO `class_student` (`class_student_id`,  `class_id`, `login_id`) VALUES
	(1, 1, 1),
	(2, 1, 3),
	(3, 1, 4),
	(4, 2, 4);

-- 建立資料(教師系統) END --  