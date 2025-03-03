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
def fetchConcept(content):

    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Content-Type': 'application/json'
    }
    
    # 設置 Prompt
    prompt = f"""
        你是一位擅長擷取文本中核心概念的助理，能夠理解並整理教材中的關鍵知識點。
        請根據我提供的教材內容，擷取其中的所有重要概念，以簡潔且清晰的方式輸出。
        請閱讀以下教材內容，並執行以下任務：
        1. 概念擷取 ：找出教材中的所有關鍵概念，涵蓋主要主題、重要名詞、核心理論或定義。
        2. 輸出格式 ：請以指定格式輸出，方便後續的應用。

        輸出範例：
        [
            'Regularization',
            'Early Stopping',
            'Normalization',
        ]

        教材內容如下：
        ```
            {content}
        ```
    """

    # 使用stderr測試，因為印在stdout會影響解析輸出內容(print也會，因為print也是輸出在stdout)
    # sys.stderr.write(prompt)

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

        content = sys.argv[1] # 文字內容

        gpt_response = fetchConcept(content)
        # sys.stderr.write(gpt_response)
        print(gpt_response)
        # print(json.dumps({"response": gpt_response}))

    else:
        print("未偵測到輸入！！！！！")
