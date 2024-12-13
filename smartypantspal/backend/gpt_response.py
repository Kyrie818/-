import os
import sys
import io
import json
import requests
from dotenv import load_dotenv
from langchain_openai import OpenAIEmbeddings
from langchain_community.vectorstores import FAISS

# 重定向標準输出，使用 UTF-8 编码
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# 載入環境變數以取得 API 金鑰
load_dotenv()
API_KEY = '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'

if not API_KEY:
    raise ValueError("請在 .env 檔案中設置您的 OPEN_AI_API_KEY。")

API_URL = "https://api.openai.com/v1/chat/completions"

# 設定向量存儲路徑 (請根據實際情況修改)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Docker 和 GCP 的路徑設置
VECTORSTORE_PATH = os.path.join(BASE_DIR, "vector")

# 載入向量存儲
def load_vectorstore(vectorstore_path):
    if not os.path.exists(vectorstore_path):
        raise ValueError(f"指定的向量存儲路徑 {vectorstore_path} 不存在，請確認路徑正確。")

    embeddings = OpenAIEmbeddings(
        model="text-embedding-3-large",
        openai_api_key=API_KEY
    )
    vectorstore = FAISS.load_local(vectorstore_path, embeddings, allow_dangerous_deserialization=True)
    return vectorstore


# 呼叫 GPT 模型生成回答（整合 RAG）
def fetch_gpt_response(user_query, conversation_history, retrieved_docs):
    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Content-Type': 'application/json'
    }

    # 整合歷史對話與檢索到的向量內容到 Prompt
    retrieved_context = "\n\n".join([doc.page_content for doc in retrieved_docs])
    prompt = f"""

        你是電腦視覺的助教，你會透過歷史對話來了解目前的對話狀況，並透過文檔的內容來回答學生的問題。請專注於回答問題中提及的具體概念，並使用文檔的資訊來提供解釋或用簡單的範例說明。不提供原文沒有提到的資訊，不回答與電腦視覺無關的問題，也不提供任何程式碼和回答程式碼相關的問題，回答都使用繁體中文

        以下是與用戶的歷史對話：
        {conversation_history}

        以下是檢索到的原文內容：
        {retrieved_context}

        問題：{user_query}

    """

    data = {
        "model": "gpt-4o",
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.7,
        "max_tokens": 1000,
        "top_p": 1,
        "frequency_penalty": 0,
        "presence_penalty": 0
    }

    response = requests.post(API_URL, headers=headers, json=data)
    response_json = response.json()

    if 'choices' in response_json and response_json['choices']:
        return response_json['choices'][0]['message']['content']
    else:
        return "Error: 無法從 GPT 獲取回答"


if __name__ == "__main__":
    # 接收從 Node.js 或其他程式傳遞過來的用戶查詢與歷史對話
    if len(sys.argv) > 2:
        user_query = sys.argv[1]
        conversation_history = sys.argv[2]
        try:
            # 加載向量存儲並檢索文件
            vectorstore = load_vectorstore(VECTORSTORE_PATH)
            retriever = vectorstore.as_retriever()
            retriever.search_kwargs["k"] = 10
            retrieved_docs = retriever.get_relevant_documents(user_query)

            # 構建 retrieved_content
            retrieved_content = [
                {"doc_id": i + 1, "content": doc.page_content}
                for i, doc in enumerate(retrieved_docs)
            ]

            # 如果沒有檢索到文檔，返回適當的提示
            if not retrieved_docs:
                gpt_response = "No relevant documents found."
            else:
                gpt_response = fetch_gpt_response(user_query, conversation_history, retrieved_docs)

            # 返回 JSON 格式的輸出
            output = {
                "retrieved_docs": retrieved_content,
                "response": gpt_response
            }
            print(json.dumps(output, ensure_ascii=False))

        except Exception as e:
            print(json.dumps({"error": str(e)}, ensure_ascii=False))
    else:
        print(json.dumps({"error": "No query or conversation history provided"}, ensure_ascii=False))



