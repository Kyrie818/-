import sys
import io
import os

from langchain_openai import OpenAIEmbeddings
from langchain_community.vectorstores import FAISS
from langchain.text_splitter import RecursiveCharacterTextSplitter

# 設定 stdout 及 stderr 為 UTF-8 編碼
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8')

# 設定 API key
# API_KEY = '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'
API_KEY = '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'

def textToVector(content, fileName):

    # 設定向量儲存的位置
    vectorPath = os.path.join('./material_vector', fileName)

    # 設定embedding模型
    embeddings = OpenAIEmbeddings(
        model = "text-embedding-3-large",
        openai_api_key=API_KEY
    )

    # 設定切分後的每個chunk所含文字數及相鄰chunk重疊字數(chunk_size=300約為2到3頁簡報的內容)
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=300, chunk_overlap=60)
    
    # 切割輸入文字
    split_texts = text_splitter.split_text(content)

    # 顯示切割結果
    # print("\n\n-------------------------------------------------------------------------------------------------------------------------------------\n\n".join(split_texts))

    try:
        vectors = FAISS.from_texts(split_texts, embeddings)
        vectors.save_local(vectorPath)
        print("向量儲存成功！")
    except Exception as e:
        print("向量儲存錯誤！，錯誤訊息為: \n" + str(e))
    
if __name__ == "__main__":
    if len(sys.argv) > 1:
        content = sys.argv[1] # 文字內容
        fileName = sys.argv[2] # 檔名
        textToVector(content, fileName)
    else:
        print("未偵測到輸入！！！！！")
