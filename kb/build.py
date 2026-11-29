#!/usr/bin/env python3
"""知识库构建：kb/data/kb.json  →  kb/site/data.js + kb/site/shots/*.jpg
用法: python3 -I kb/build.py            (增量：已存在的截图跳过)
      python3 -I kb/build.py --force    (重新截图)
"""
import json, os, subprocess, sys

KB = os.path.dirname(os.path.abspath(__file__))
SITE = f"{KB}/site"
RAW = f"{KB}/raw"
force = "--force" in sys.argv

d = json.load(open(f"{KB}/data/kb.json"))
vids = {v["id"]: v for v in d["videos"]}
os.makedirs(f"{SITE}/shots", exist_ok=True)

# 校验
allowed = {t for g in d["taxonomy"] for t in g["tags"]}
for e in d["entries"]:
    assert e["video"] in vids, f"{e['id']} 视频不存在"
    for t in e["tags"]:
        assert t in allowed, f"{e['id']} 未登记标签 {t}"
    dur = vids[e["video"]]["duration"]
    assert 0 <= e["start"] < e["end"] <= dur, f"{e['id']} 时间越界"
    for s in e["shots"]:
        assert 0 <= s < dur, f"{e['id']} 截图时间越界 {s}"

# 口播文案（有 transcript.json 的视频）
speech = {}
for v in d["videos"]:
    p = f"{RAW}/{v['douyinId']}/transcript.json"
    if os.path.exists(p):
        segs = json.load(open(p))
        # 过滤静音幻觉：过短或明显字幕署名
        segs = [s for s in segs if len(s["text"]) > 3 and "字幕by" not in s["text"]]
        speech[v["id"]] = segs

made = 0
for e in d["entries"]:
    v = vids[e["video"]]
    src = f"{RAW}/{v['douyinId']}/{v['douyinId']}.mp4"
    e["shotFiles"] = []
    for i, t in enumerate(e["shots"]):
        name = f"{e['id']}_{i+1}.jpg"
        out = f"{SITE}/shots/{name}"
        if force or not os.path.exists(out):
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(t), "-i", src,
                            "-frames:v", "1", "-vf", "scale=960:-2", "-q:v", "4", out], check=True)
            made += 1
        e["shotFiles"].append({"file": f"shots/{name}", "t": t})
    segs = speech.get(e["video"])
    if segs:
        e["speech"] = " ".join(s["text"] for s in segs if s["end"] > e["start"] and s["start"] < e["end"])
    else:
        e["speech"] = ""
    del e["shots"]

# 视频来源路径（相对 site/ 的 raw 目录）
for v in d["videos"]:
    v["file"] = f"../raw/{v['douyinId']}/{v['douyinId']}.mp4"

d["built"] = subprocess.run(["date", "+%Y-%m-%d %H:%M"], capture_output=True, text=True).stdout.strip()
with open(f"{SITE}/data.js", "w") as f:
    f.write("window.KB_DATA = " + json.dumps(d, ensure_ascii=False) + ";\n")
print(f"完成：{len(d['entries'])} 条笔记，新截图 {made} 张 → {SITE}/data.js")
