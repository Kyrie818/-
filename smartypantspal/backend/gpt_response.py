import requests
import json
import sys
import io

# 重定向标准输出，使用 UTF-8 编码
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# OpenAI API Key
API_KEY = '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'
API_URL = 'https://api.openai.com/v1/chat/completions'

# 調用 GPT API 獲取回答
def fetch_gpt_response(user_query):
    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Content-Type': 'application/json'
    }
    
    # 設置 Prompt
    prompt = f"""
    你是一個知識豐富且友善的助理。請回答以下問題：
    {user_query}
    """

    data = {
        "model": "gpt-4o-2024-05-13",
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

    # 提取 GPT 的回應
    if 'choices' in response_json and response_json['choices']:
        return response_json['choices'][0]['message']['content']
    else:
        return "Error: No response from GPT"


if __name__ == "__main__":
    # 接收從 Node.js 傳遞過來的用戶查詢
    if len(sys.argv) > 1:
        user_query = sys.argv[1]
        gpt_response = fetch_gpt_response(user_query)
        print(json.dumps({"response": gpt_response}))
    else:
        print(json.dumps({"response": "No query provided"}))
