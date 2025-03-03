import os
import sys
import io
import time
import json
import requests
import warnings
import contextlib
from dotenv import load_dotenv

# 過濾警告，但不要重定向 stderr（debug 訊息會正常輸出）
warnings.filterwarnings("ignore")

# LangChain 相關引用
from langchain_openai import OpenAIEmbeddings
from langchain_community.vectorstores import FAISS
from langchain.agents import initialize_agent, Tool, AgentType
from langchain.chat_models import ChatOpenAI
from langchain.schema import HumanMessage  # 正確的訊息類型

# 設定 sys.stdout 的編碼為 utf-8
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# 加載 .env 檔案中的環境變量
load_dotenv()
# API_KEY = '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'
API_KEY = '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'
if not API_KEY:
    raise ValueError("請填入OPEN_AI_API_KEY。")

# 向量存儲路徑與 API URL
# 設定向量存儲路徑 (請根據實際情況修改)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Docker 和 GCP 的路徑設置
VECTORSTORE_PATH = os.path.join(BASE_DIR, "vector")
API_URL = "https://api.openai.com/v1/chat/completions"

def load_vectorstore(vectorstore_path):
    if not os.path.exists(vectorstore_path):
        raise ValueError(f"指定的向量存儲路徑 {vectorstore_path} 不存在，請確認路徑正確。")
    embeddings = OpenAIEmbeddings(
        model="text-embedding-3-large",
        openai_api_key=API_KEY
    )
    vectorstore = FAISS.load_local(vectorstore_path, embeddings, allow_dangerous_deserialization=True)
    return vectorstore

def fetch_gpt_response(user_query, retrieved_docs):
    headers = {
        'Authorization': f'Bearer {API_KEY}',
        'Content-Type': 'application/json'
    }
    context = "\n\n".join([doc.page_content for doc in retrieved_docs])
    prompt = f"""
你是電腦視覺領域的助教，請根據以下教材內容回答學生的問題，嚴格根據教材內容回答，不提供額外資訊：
教材內容：
{context}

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
    response.encoding = 'utf-8'
    response_json = response.json()
    if 'choices' in response_json and response_json['choices']:
        return response_json['choices'][0]['message']['content']
    else:
        return "Error: 無法從 GPT 獲取回答"

def fetch_rag_response(user_query):
    try:
        vectorstore = load_vectorstore(VECTORSTORE_PATH)
        retriever = vectorstore.as_retriever()
        retriever.search_kwargs["k"] = 10
        retrieved_docs = retriever.get_relevant_documents(user_query)
        return fetch_gpt_response(user_query, retrieved_docs)
    except Exception as e:
        return f"Error: {str(e)}"

def rag_tool(query: str) -> str:
    return fetch_rag_response(query)

tool_rag = Tool(
    name="Textbook Q&A Tool",
    func=rag_tool,
    description=(
        "當學生提問與教材內容相關的問題時，使用此工具從教材向量庫中檢索信息，"
        "根據教材內容生成回答。"
    )
)

# 設置 verbose=True 以讓 Agent 的除錯訊息輸出到 stderr
agent = initialize_agent(
    tools=[tool_rag],
    llm=ChatOpenAI(model_name="gpt-4o", openai_api_key=API_KEY, temperature=0.7),
    agent=AgentType.ZERO_SHOT_REACT_DESCRIPTION,
    verbose=True,
    handle_parsing_errors=True
)

if __name__ == "__main__":
    if len(sys.argv) > 2:
        user_query = sys.argv[1]
        conversation_history = sys.argv[2]
        try:
            vectorstore = load_vectorstore(VECTORSTORE_PATH)
            retriever = vectorstore.as_retriever()
            retriever.search_kwargs["k"] = 10
            retrieved_docs = retriever.get_relevant_documents(user_query)
            retrieved_content = [
                {"doc_id": i + 1, "content": doc.page_content}
                for i, doc in enumerate(retrieved_docs)
            ]
            if not retrieved_docs:
                gpt_response = "No relevant documents found."
            else:
                combined_query = (
                    f"請以繁體中文回答下列問題。\n"
                    f"以下是最近的對話記錄：\n{conversation_history}\n\n"
                    f"使用者最新提問：{user_query}\n\n"
                    f"以下是檢索到的教材內容：\n" +
                    "\n\n".join([doc.page_content for doc in retrieved_docs])
                )
                # 捕獲 agent.run() 期間的所有輸出到 dummy_out，並將其寫到 stderr
                dummy_out = io.StringIO()
                with contextlib.redirect_stdout(dummy_out):
                    gpt_response = agent.run(combined_query)
                sys.stderr.write(dummy_out.getvalue())
                # 如果需要，可對 gpt_response 進行 re-encode，但最好直接確保輸出正確
                gpt_response = gpt_response.encode('utf-8', errors='replace').decode('utf-8')
            output = {
                "retrieved_docs": retrieved_content,
                "response": gpt_response
            }
            # 直接將最終 JSON 輸出為 UTF-8 位元組到 stdout
            sys.stdout.buffer.write(json.dumps(output, ensure_ascii=False).encode('utf-8'))
        except Exception as e:
            sys.stdout.buffer.write(json.dumps({"error": str(e)}, ensure_ascii=False).encode('utf-8'))
    else:
        sys.stdout.buffer.write(json.dumps({"error": "No query or conversation history provided"}, ensure_ascii=False).encode('utf-8'))
