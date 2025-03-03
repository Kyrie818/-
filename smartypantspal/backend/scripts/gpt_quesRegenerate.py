import requests
import json
import sys
import io

# 設定 stdout 及 stderr 為 UTF-8 編碼
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

# 設定 API key
# API_KEY = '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'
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
        正確答案為{question['answer']}，我覺得這題的{option}選項內容不太合適，請你幫我重新生成，並且注意重新生成的內容不要影響到原本的答案，
        結果直接輸出重新生成後的{option}選項內容給我就好，格式為'content: 範例選項內容'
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
