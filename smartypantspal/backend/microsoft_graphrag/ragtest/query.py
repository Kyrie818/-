import sys
import json
import asyncio
import os
import yaml
import pandas as pd
import graphrag.api as api
from graphrag.config.create_graphrag_config import create_graphrag_config
import logging

# 確保 stdout 與 stderr 使用 UTF-8 編碼
sys.stdout.reconfigure(encoding="utf-8")
sys.stderr.reconfigure(encoding="utf-8")

logging.basicConfig(stream=sys.stderr, level=logging.DEBUG)

# 調整部分套件的 logger 級別，避免 debug 訊息干擾輸出
logging.getLogger("httpcore.http11").setLevel(logging.WARNING)
logging.getLogger("httpcore.connection").setLevel(logging.WARNING)

# 設定專案目錄
PROJECT_DIRECTORY = os.path.dirname(os.path.abspath(__file__))
logging.debug(f"PROJECT_DIRECTORY: {PROJECT_DIRECTORY}")

async def main():
    logging.debug("Query script started.")
    
    # 檢查命令列參數：至少需要 user_query
    # 我們預期傳入兩個參數：sys.argv[1]=user_query, sys.argv[2]=conversation_history (可為空字串)
    if len(sys.argv) < 2:
        logging.error("Missing user_query parameter.")
        print(json.dumps({"error": "Missing user_query parameter"}))
        sys.stdout.flush()
        sys.exit(1)
    
    user_query = sys.argv[1]
    # 如果有提供歷史對話參數，就取得；否則設為空字串
    conversation_history = sys.argv[2] if len(sys.argv) >= 3 else ""
    
    # 將歷史對話與當前問題整合為最終查詢內容
    if conversation_history:
        final_query = f"歷史對話:\n{conversation_history}\n\n當前問題:\n{user_query}"
    else:
        final_query = user_query

    logging.debug(f"user_query: {user_query}")
    logging.debug(f"conversation_history: {conversation_history}")
    logging.debug(f"final_query: {final_query}")

    # 1. 讀取 settings.yaml 配置檔
    settings_file = os.path.join(PROJECT_DIRECTORY, "settings.yaml")
    logging.debug(f"Attempting to load settings from: {settings_file}")
    try:
        with open(settings_file, "r", encoding="utf-8") as f:
            settings = yaml.safe_load(f)
        logging.debug("Successfully loaded settings.yaml.")
    except Exception as e:
        logging.error(f"Failed to load settings.yaml: {e}")
        print(json.dumps({"error": f"讀取設定檔失敗: {e}"}))
        sys.stdout.flush()
        sys.exit(1)

    # 2. 建立 Graphrag 配置物件
    logging.debug("Creating Graphrag config...")
    try:
        graphrag_config = create_graphrag_config(values=settings, root_dir=PROJECT_DIRECTORY)
        logging.debug("Successfully created Graphrag config.")
    except Exception as e:
        logging.error(f"Failed to create Graphrag config: {e}")
        print(json.dumps({"error": f"建立 Graphrag 配置失敗: {e}"}))
        sys.stdout.flush()
        sys.exit(1)

    # 3. 讀取索引資料
    logging.debug("Loading index data...")
    nodes_path = os.path.join(PROJECT_DIRECTORY, "output", "create_final_nodes.parquet")
    entities_path = os.path.join(PROJECT_DIRECTORY, "output", "create_final_entities.parquet")
    communities_path = os.path.join(PROJECT_DIRECTORY, "output", "create_final_communities.parquet")
    community_reports_path = os.path.join(PROJECT_DIRECTORY, "output", "create_final_community_reports.parquet")

    # 嘗試讀取 nodes
    if os.path.exists(nodes_path):
        try:
            nodes = pd.read_parquet(nodes_path)
            logging.debug("Nodes loaded successfully.")
        except Exception as e:
            logging.error(f"Failed to load nodes from {nodes_path}: {e}")
            print(json.dumps({"error": f"讀取 {nodes_path} 失敗: {e}"}))
            sys.stdout.flush()
            sys.exit(1)
    else:
        logging.warning("create_final_nodes.parquet not found, using empty DataFrame.")
        nodes = pd.DataFrame()

    # 讀取 entities
    if os.path.exists(entities_path):
        try:
            entities = pd.read_parquet(entities_path)
            logging.debug("Entities loaded successfully.")
        except Exception as e:
            logging.error(f"Failed to load entities from {entities_path}: {e}")
            print(json.dumps({"error": f"讀取 {entities_path} 失敗: {e}"}))
            sys.stdout.flush()
            sys.exit(1)
    else:
        logging.error(f"Entities file not found at {entities_path}.")
        print(json.dumps({"error": f"找不到 create_final_entities.parquet，路徑：{entities_path}"}))
        sys.stdout.flush()
        sys.exit(1)

    # 讀取 communities
    if os.path.exists(communities_path):
        try:
            communities = pd.read_parquet(communities_path)
            logging.debug("Communities loaded successfully.")
        except Exception as e:
            logging.error(f"Failed to load communities from {communities_path}: {e}")
            print(json.dumps({"error": f"讀取 {communities_path} 失敗: {e}"}))
            sys.stdout.flush()
            sys.exit(1)
    else:
        logging.error(f"Communities file not found at {communities_path}.")
        print(json.dumps({"error": f"找不到 create_final_communities.parquet，路徑：{communities_path}"}))
        sys.stdout.flush()
        sys.exit(1)

    # 讀取 community_reports
    if os.path.exists(community_reports_path):
        try:
            community_reports = pd.read_parquet(community_reports_path)
            logging.debug("Community reports loaded successfully.")
        except Exception as e:
            logging.error(f"Failed to load community reports from {community_reports_path}: {e}")
            print(json.dumps({"error": f"讀取 {community_reports_path} 失敗: {e}"}))
            sys.stdout.flush()
            sys.exit(1)
    else:
        logging.error(f"Community reports file not found at {community_reports_path}.")
        print(json.dumps({"error": f"找不到 create_final_community_reports.parquet，路徑：{community_reports_path}"}))
        sys.stdout.flush()
        sys.exit(1)

    logging.debug("Index data loaded successfully.")

    # 4. 呼叫全局查詢 API (將最終查詢內容傳入)
    logging.debug("Calling global search API...")
    try:
        response, context = await api.global_search(
            config=graphrag_config,
            query=final_query,
            nodes=nodes,
            entities=entities,
            communities=communities,
            community_reports=community_reports,
            community_level=2,
            dynamic_community_selection=False,
            response_type="Multiple Paragraphs"
        )
        logging.debug("Global search API call succeeded.")
    except Exception as e:
        logging.error(f"Global search API call failed: {e}")
        print(json.dumps({"error": f"查詢 API 呼叫失敗: {e}"}))
        sys.stdout.flush()
        sys.exit(1)

    # 5. 準備並輸出結果 (只在 stdout 印 JSON)
    result = {
        "response": response,
        "context": context
    }
    logging.debug("Final result prepared, outputting JSON:")
    logging.debug(json.dumps(result, ensure_ascii=False))

    # 將 JSON 輸出到 stdout (Node.js 會解析此 JSON)
    print(json.dumps(result, ensure_ascii=False))
    sys.stdout.flush()

    logging.debug("Script finished successfully.")

if __name__ == "__main__":
    asyncio.run(main())
