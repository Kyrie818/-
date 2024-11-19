import requests
import json
import sys
import io

# 設定 stdout 及 stderr 為 UTF-8 編碼
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

# 設定 API key
API_KEY = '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'
API_URL = 'https://api.openai.com/v1/chat/completions'

# 調用 GPT API 獲取回答
def fetch_gpt_response(question, option):

    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Content-Type': 'application/json'
    }
    
    # 設置 Prompt
    prompt = f"""
        以下我會給你一個題目的資訊，
        題目內容: '{question['content']} (A){question['option1']} (B){question['option2']} (C){question['option3']} (D){question['option4']}'，
        正確答案為{question['answer']}，我覺得這題的{question['answer']}選項不太合適，可以幫我重新生成一個嗎，並且如果答案有更改到的話也幫我一併更改，
        結果輸出為json給我，輸出結果只要有{question['answer']}選項的內容跟正確答案就好，答案用ABCD表示，格式為'修改後選項內容: '範例選項內容', 正確答案: '範例答案''
    """

    # 使用stderr測試，因為印在stdout會影響解析輸出內容(print也會，因為print也是輸出在stdout)
    sys.stderr.write(prompt)

    data = {
        "model": "chatgpt-4o-latest",
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.7,
        "max_tokens": 1000,
        "top_p": 1,
        "frequency_penalty": 0,
        "presence_penalty": 0
    }

    # 發送 POST 請求
    response = requests.post(API_URL, headers=headers, json=data)
    response_json = response.json()

    # 檢查 API 回應是否有 choice 欄位來判斷 API 回應是否有內容
    if 'choices' in response_json and response_json['choices']:
        return response_json['choices'][0]['message']['content']
    else:
        return "Error: No response from GPT"


if __name__ == "__main__":
    if len(sys.argv) > 1:

        question = json.loads(sys.argv[1])  # 題目內容
        option = sys.argv[2]                # 欲更改的選項

        
        gpt_response = fetch_gpt_response(question, option)
        print(json.dumps({"response": gpt_response}))
    else:
        print(json.dumps({"response": "No query provided"}))
