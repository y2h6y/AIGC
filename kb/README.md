# 视频灵感库

打开方式：双击 `kb/site/index.html`（Chrome/Safari 均可，离线可用）。

## 目录
- `data/kb.json`  笔记的**唯一数据源**（视频、标签体系、套路库、每条笔记）
- `build.py`      读取 kb.json → 截图 + 生成 `site/data.js`
- `site/`         网页（index.html / app.js / style.css / data.js / shots/）
- `raw/<抖音ID>/` 下载的原视频、联系图 sheets/、帧 frames2s/、transcript.json（口播）
- `../.tools/`    工具链（venv: yt-dlp、scenedetect、faster-whisper；scripts/analyze.py、transcribe.py）

## 新增一个视频的流程
1. 下载到 `raw/<ID>/<ID>.mp4`（抖音：用 Playwright MCP 打开页面取流地址，见 memory）
2. `.tools/venv/bin/python -I .tools/scripts/analyze.py <ID>`   → 联系图（每 2 秒一帧，带时间戳）
3. 有口播的：`.tools/venv/bin/python -I .tools/scripts/transcribe.py <ID>`
4. 看联系图，往 `data/kb.json` 追加 video 与 entries（时间段、好在哪、可学到、复现思路、标签、shots 截图时间点）
5. `python3 -I kb/build.py` 重新生成网页数据

## 网页功能
搜索（多词 AND，`#标签` 精确匹配标签）· 标签分面筛选（实时计数）· 视频/星级/排序 · 套路库 · 片段回放 ·
编辑笔记（存浏览器 localStorage，可导出/导入）· 链接状态写在 URL hash，可收藏/分享。快捷键：`/` 搜索，`←/→` 切换，`Esc` 关闭。
