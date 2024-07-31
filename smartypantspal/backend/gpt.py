import requests
import pymysql
import json
import time
import sys
import io

# 重定向标准输出，使用 UTF-8 编码
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
api_key = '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'
question_content = ''

# 设置API的URL
api_url = 'https://api.openai.com/v1/chat/completions'
# global question_content

# 請求GPT函式


def require_gpt(short_question, question_content):

    content = "你是一位專業的資訊工程教授，我希望你幫我批改簡答題，我會提供給你一個問題和答案，你只需判斷後回答我'正確'或者'錯誤'不須生成其餘文字，若寫'Unfilled'則是錯誤，問題：" + \
        short_question + "答案:" + question_content

    # 准备请求的数据
    data = {
        "model": "gpt-4o-2024-05-13",  # 指定模型
        "messages": [
            {"role": "user", "content": content}
        ],
        "temperature": 0.5,  # 生成的温度，范围从0到1
        "max_tokens": 4096,  # 生成的最大令牌数
        "top_p": 1,  # 用于控制多样性的参数
        "frequency_penalty": 0,  # 频率惩罚参数
        "presence_penalty": 0  # 存在惩罚参数
    }

    # 设置请求的头部，包括你的API密钥
    headers = {
        'Authorization': f'Bearer {api_key}',
        'Content-Type': 'application/json'
    }

    # 发送POST请求
    response = requests.post(api_url, json=data, headers=headers)
    # 将 JSON 字符串转换为字典
    data = json.loads(response.text)

    # 提取内容
    content = data['choices'][0]['message']['content']

    # print(content)  # 输出: 錯誤
    # 打印响应的文本
    # print(response.text)
    return content


def require_explain_gpt(short_question, question_content):

    content = "你是一位專業的資訊工程教授，我希望你幫我批改簡答題，我會提供給你一個問題和答案，你判斷後正確或錯誤後，根據答案提供一個簡短的解釋，只提供解釋就好不需要回復正確或錯誤，格式為'explain:'後面加上你的回覆，問題是：" + \
        short_question + "答案是:" + question_content

    # 准备请求的数据
    data = {
        "model": "gpt-4-turbo",  # 指定模型
        "messages": [
            {"role": "user", "content": content}
        ],
        "temperature": 0.5,  # 生成的温度，范围从0到1
        "max_tokens": 4096,  # 生成的最大令牌数
        "top_p": 1,  # 用于控制多样性的参数
        "frequency_penalty": 0,  # 频率惩罚参数
        "presence_penalty": 0  # 存在惩罚参数
    }

    # 设置请求的头部，包括你的API密钥
    headers = {
        'Authorization': f'Bearer {api_key}',
        'Content-Type': 'application/json'
    }

    # 发送POST请求
    response = requests.post(api_url, json=data, headers=headers)
    # 将 JSON 字符串转换为字典
    data = json.loads(response.text)

    # 提取内容
    content = data['choices'][0]['message']['content']

    # print(content)  # 输出: 錯誤
    # 打印响应的文本
    # print(response.text)
    return content


if __name__ == '__main__':

    try:
        # Open database connection
        db = pymysql.connect(
            # dev version
            host='127.0.0.1',
            user="root",
            password="",
            # # docker version
            # host='host.docker.internal',
            # user="root",
            # password="",
            # #product version
            # host='host.docker.internal',
            # user="admin",
            # password="209balsdiA",
            
            database='gpt_database',
            charset='utf8mb4',
            cursorclass=pymysql.cursors.DictCursor)
        # prepare a cursor object using cursor() method
        cursor = db.cursor()
        # 设置会话级别的事务隔离级别为 READ COMMITTED
        cursor.execute(
            "SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED;")

        while True:
            sql = "SELECT * FROM gpt_judge"
            cursor.execute(sql)
            data = cursor.fetchall()
            # print(data)

            for i in range(len(data)):
                # print(i)
                if data[i]['anwser_explain'] and data[0]['gpt_response']:
                    # print('目前沒有題目修改')
                    time.sleep(5)  # 延迟5秒
                    pass
                else:
                    anwser_list = []
                    explain_list = []
                    short_question = data[i]['short_question']
                    short_anwser = data[i]['short_anwser_question']
                    # 使用 split() 方法以逗号分割字符串
                    split_list_short_question = short_question.split(',')
                    # 使用 split() 方法以逗号分割字符串
                    split_list_short_anwser = short_anwser.split(',')
                    # 使用 for 循环按索引遍历列表
                    for j in range(len(split_list_short_anwser)):
                        # print(split_list_short_question[i],split_list_short_anwser[i])
                        response = require_gpt(
                            split_list_short_question[j], split_list_short_anwser[j])
                        response_explain = require_explain_gpt(
                            split_list_short_question[j], split_list_short_anwser[j])
                        anwser_list.append(response)
                        explain_list.append(response_explain)
                    # list.append(response)
                    # 在循环内部，打印每个元素
                    # print(list)
                    comma_separated_string_anwser = ','.join(anwser_list)
                    comma_separated_string_explain = ','.join(explain_list)
                    try:
                        print(comma_separated_string_anwser)
                        print(comma_separated_string_explain)
                    except UnicodeEncodeError:
                        sys.stdout.buffer.write(
                            (comma_separated_string_anwser + '\n').encode('utf-8'))
                        sys.stdout.buffer.write(
                            (comma_separated_string_explain + '\n').encode('utf-8'))
                    print(comma_separated_string_anwser,
                          comma_separated_string_explain)
                    gpt_id = data[i]['gpt_response_id']
                    # print(int(gpt_id))
                    # db.commit() 執行像插入、更新或刪除這樣的操作之後，db.commit() 被用來對這些改變進行確認，使其成為資料庫中的永久變更
                    sql = "UPDATE gpt_judge SET anwser_explain = '%s' ,gpt_response = '%s' where gpt_response_id = '%d' " % (
                        comma_separated_string_explain, comma_separated_string_anwser, gpt_id)
                    # print(sql)
                    cursor.execute(sql)

                    # 去抓這個學生student_anwser的選擇題分數和該次考試的總題數來算出簡答題分數再把總分傳到student_anwser
                    student_id = data[i]['student']
                    student_score_sql = "SELECT score, question_id_csv FROM student_anwser WHERE student = %s"
                    cursor.execute(student_score_sql, (student_id,))
                    student_data = cursor.fetchone()
                    if student_data:
                        student_score = student_data['score']
                        question_id_csv = student_data['question_id_csv']
                        question_len = len(question_id_csv.split(','))
                        print(
                            f"Student ID: {student_id}, Score: {student_score}, Question Length: {question_len}")
                        # 每題的分數
                        score_per_question = 100 / question_len

                        # 計算正確的題數
                        correct_answers = comma_separated_string_anwser.split(
                            ',').count('正確')

                        # 計算總得分
                        total_score = student_score + correct_answers * score_per_question

                        print(
                            f"Student ID: {student_id}, Total Score: {total_score}")
                        update_score_sql = "UPDATE student_anwser SET total_score = %s WHERE student = %s"
                        cursor.execute(update_score_sql,
                                       (total_score, student_id))
                    else:
                        student_score = None
                        question_len = None
                        print(
                            f"Student ID: {student_id} has no scores or question IDs recorded.")

                    # time.sleep(5)  # 延迟5秒
                    db.commit()
                    # print(explain_list)
            break
    finally:
        db.close()       # 使用 join() 方法將列表轉換為以逗號分隔的字符串sd
        # global list
        # execute SQL query using execute() method.
        # cursor.execute("SELECT VERSION()")

        # Fetch a single row using fetchone() method.
        # data = cursor.fetchone()

        # print("Database version : %s " % data)

        # disconnect from server
        # db.close()

        # sql = "UPDATE tempdat SET tt1 = '%f' ,tdate = CURRENT_DATE(),ttime = '%s' " % (rt_temp_1,now_time)

# 设置你的API密钥
    # require_gpt(question_content)
