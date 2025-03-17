import sys
import os
import asyncio
import json
import logging
import pandas as pd
import tiktoken

from graphrag.config.enums import ModelType
from graphrag.config.models.language_model_config import LanguageModelConfig
from graphrag.language_model.manager import ModelManager
from graphrag.query.indexer_adapters import (
    read_indexer_communities,
    read_indexer_entities,
    read_indexer_reports,
)
from graphrag.query.structured_search.global_search.community_context import GlobalCommunityContext
from graphrag.query.structured_search.global_search.search import GlobalSearch

# 確保 stdout 與 stderr 使用 UTF-8 編碼
sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

logging.basicConfig(stream=sys.stderr, level=logging.DEBUG)
# 調整部分 logger 級別，避免干擾主要輸出
logging.getLogger("httpcore.http11").setLevel(logging.WARNING)
logging.getLogger("httpcore.connection").setLevel(logging.WARNING)

# 取得專案根目錄
PROJECT_DIRECTORY = os.path.dirname(os.path.abspath(__file__))
logging.debug(f"PROJECT_DIRECTORY: {PROJECT_DIRECTORY}")

# ---------------------------
# 從命令列取得參數 (user_query 與 conversation_history)
# ---------------------------
if len(sys.argv) < 2:
    error_response = {"error": "Missing user_query parameter."}
    print(json.dumps(error_response, ensure_ascii=False))
    sys.exit(1)

user_query = sys.argv[1]
conversation_history = sys.argv[2] if len(sys.argv) >= 3 else ""
logging.debug(f"user_query: {user_query}")
logging.debug(f"conversation_history: {conversation_history}")

# 整合查詢內容 (若有歷史對話，則附上；否則僅使用最新問題)
# if conversation_history.strip():
#     final_query = f"歷史對話:\n{conversation_history}\n\n當前問題:\n{user_query}"
# else:
final_query = user_query
logging.debug(f"Final query: {final_query}")

# ---------------------------
# 從環境變數取得 API Key 與 LLM 模型 (請自行設定或替換預設值)
# ---------------------------
os.environ.setdefault("GRAPHRAG_API_KEY", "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")  # 請替換成你的 API key
os.environ.setdefault("GRAPHRAG_LLM_MODEL", "gpt-4o") 
api_key = os.environ["GRAPHRAG_API_KEY"]
llm_model = os.environ["GRAPHRAG_LLM_MODEL"]

# ---------------------------
# 建立 LLM 配置與模型
# ---------------------------
try:
    config = LanguageModelConfig(
        api_key=api_key,
        type=ModelType.OpenAIChat,
        model=llm_model,
        max_retries=20,
    )
    model = ModelManager().get_or_create_chat_model(
        name="global_search",
        model_type=ModelType.OpenAIChat,
        config=config,
    )
    token_encoder = tiktoken.encoding_for_model(llm_model)
    logging.debug("LLM model and token encoder created successfully.")
except Exception as e:
    logging.error(f"Failed to create LLM model: {e}")
    print(json.dumps({"error": f"建立 LLM 模型失敗: {e}"}, ensure_ascii=False))
    sys.exit(1)

# ---------------------------
# 載入索引資料 (假設資料存放於 output 資料夾中)
# ---------------------------
INPUT_DIR = os.path.join(PROJECT_DIRECTORY, "output")
COMMUNITY_TABLE = "communities.parquet"
COMMUNITY_REPORT_TABLE = "community_reports.parquet"
ENTITY_TABLE = "entities.parquet"
COMMUNITY_LEVEL = 2

try:
    community_df = pd.read_parquet(os.path.join(INPUT_DIR, COMMUNITY_TABLE))
    logging.debug("Communities data loaded successfully.")
except Exception as e:
    logging.error(f"Failed to load communities data: {e}")
    print(json.dumps({"error": f"讀取 communities 失敗: {e}"}, ensure_ascii=False))
    sys.exit(1)

try:
    entity_df = pd.read_parquet(os.path.join(INPUT_DIR, ENTITY_TABLE))
    logging.debug("Entities data loaded successfully.")
except Exception as e:
    logging.error(f"Failed to load entities data: {e}")
    print(json.dumps({"error": f"讀取 entities 失敗: {e}"}, ensure_ascii=False))
    sys.exit(1)

try:
    report_df = pd.read_parquet(os.path.join(INPUT_DIR, COMMUNITY_REPORT_TABLE))
    logging.debug("Community reports data loaded successfully.")
except Exception as e:
    logging.error(f"Failed to load community reports data: {e}")
    print(json.dumps({"error": f"讀取 community reports 失敗: {e}"}, ensure_ascii=False))
    sys.exit(1)

# 轉換資料格式
communities = read_indexer_communities(community_df, report_df)
reports = read_indexer_reports(report_df, community_df, COMMUNITY_LEVEL)
entities = read_indexer_entities(entity_df, community_df, COMMUNITY_LEVEL)
logging.debug(f"Total reports: {len(report_df)}; Reports after filtering: {len(reports)}")

# ---------------------------
# 建立全域查詢背景 (GlobalCommunityContext)
# ---------------------------
context_builder = GlobalCommunityContext(
    community_reports=reports,
    communities=communities,
    entities=entities,
    token_encoder=token_encoder,
)

context_builder_params = {
    "use_community_summary": False,
    "shuffle_data": True,
    "include_community_rank": True,
    "min_community_rank": 0,
    "community_rank_name": "rank",
    "include_community_weight": True,
    "community_weight_name": "occurrence weight",
    "normalize_community_weight": True,
    "max_tokens": 12_000,
    "context_name": "Reports",
}

map_llm_params = {
    "max_tokens": 1000,
    "temperature": 0.0,
    "response_format": {"type": "json_object"},
}

reduce_llm_params = {
    "max_tokens": 2000,
    "temperature": 0.0,
}

# ---------------------------
# 建立 GlobalSearch 查詢引擎
# ---------------------------
try:
    search_engine = GlobalSearch(
        model=model,
        context_builder=context_builder,
        token_encoder=token_encoder,
        max_data_tokens=12_000,
        map_llm_params=map_llm_params,
        reduce_llm_params=reduce_llm_params,
        allow_general_knowledge=False,
        json_mode=True,
        context_builder_params=context_builder_params,
        concurrent_coroutines=32,
        response_type="multiple paragraphs",
    )
    logging.debug("GlobalSearch engine created successfully.")
except Exception as e:
    logging.error(f"Failed to create GlobalSearch engine: {e}")
    print(json.dumps({"error": f"建立 GlobalSearch 引擎失敗: {e}"}, ensure_ascii=False))
    sys.exit(1)

# ---------------------------
# 執行查詢並僅回傳 global search 的 response
# ---------------------------
async def main():
    try:
        result = await search_engine.search(final_query)
    except Exception as e:
        logging.error(f"Search API call failed: {e}")
        print(json.dumps({"error": f"查詢 API 呼叫失敗: {e}"}, ensure_ascii=False))
        sys.exit(1)
    
    # 僅回傳 global search 的 response
    output = {"response": result.response}
    logging.debug("Final result prepared, outputting JSON:")
    logging.debug(json.dumps(output, ensure_ascii=False, indent=2))
    print(json.dumps(output, ensure_ascii=False))
    sys.stdout.flush()

if __name__ == "__main__":
    asyncio.run(main())
