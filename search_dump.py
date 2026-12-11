import json
import os

transcript_path = r"C:\Users\murilo\.gemini\antigravity\brain\16bb8cbc-9a08-4681-8da1-6861bae40d51\.system_generated\logs\chunks\transcript\00000000.jsonl"
full_transcript_path = r"C:\Users\murilo\.gemini\antigravity\brain\16bb8cbc-9a08-4681-8da1-6861bae40d51\.system_generated\logs\chunks\transcript_full\00000000.jsonl"

def search_file(p):
    if not os.path.exists(p):
        return
    with open(p, "r", encoding="utf-8", errors="ignore") as f:
        for idx, line in enumerate(f):
            if "process_month_dump" in line:
                try:
                    data = json.loads(line)
                    step = data.get("step_index")
                    src = data.get("source")
                    tp = data.get("type")
                    created = data.get("created_at")
                    content = str(data.get("content", ""))
                    tool_calls = data.get("tool_calls", [])
                    print(f"[{os.path.basename(p)}] Line {idx} | Step {step} | {src} | {tp} | {created}")
                    if content:
                        print("  Content preview:", content[:180].replace("\n", " "))
                    if tool_calls:
                        print("  Tool calls count:", len(tool_calls))
                except Exception as e:
                    print("  Error:", e)

search_file(transcript_path)
