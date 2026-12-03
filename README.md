# AIGC · AI 科普视频创作集

用代码生成 AI 科普短视频的完整工作流：**选题 → 文案 → 配音（声音克隆）→ Remotion 动画 → 渲染成片**，附带一个「视频灵感库」用于拆解和学习优秀视频的手法。

## 成品视频

| 视频 | 时长 | 说明 | 文件 |
|---|---|---|---|
| 《黎曼猜想，被 AI 证明了？》 | 3:00 | 无口播，逐字淡入字幕，金黑复古风，14 个镜头 | `out/riemann-hypothesis-ai.mp4` |
| 《Token 焦虑》 | 1:30 | 有口播（克隆配音），积木像素风，含 3D 环绕运镜 | `out/token-anxiety-myvoice.mp4` |

## 目录结构

```
├── riemann-video/   《黎曼猜想》项目（Remotion + React）
├── token-video/     《Token 焦虑》项目（Remotion + React）
├── kb/              视频灵感库（网页 + 数据，可检索拆解笔记）
└── out/             渲染成品的视频
```

### 两个视频项目

都是标准的 [Remotion](https://remotion.dev) 项目：

```bash
cd token-video          # 或 riemann-video
npm install             # 安装依赖
npm run dev             # 启动 Remotion Studio 预览
npx remotion render TokenAnxiety out/video.mp4   # 渲染
```

- 场景在 `src/scenes/`，公共组件在 `src/components/`
- 《Token 焦虑》的文案在 `src/data/script.json`，场景时长由配音时长自动计算（`src/lib.ts`）
- 配音、音效、配乐在 `public/` 目录

### 视频灵感库（`kb/`）

一个纯静态网页，用于拆解参考视频、沉淀「好在哪」笔记，支持标签检索、关键词搜索、片段回放。

打开方式：

```bash
cd kb
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000/site/
```

数据源是 `kb/data/kb.json`，改完数据后运行 `python3 -I kb/build.py` 重新生成网页。

## 按类型做视频（Claude Code skills）

`.claude/skills/` 里把灵感库总结成了可复用的制作方法。在本目录用 Claude Code 说「做一个视频」，会先让你选类型、视觉风格、声音模式、招牌效果和时长，确认分镜后再制作。

| 类型 | skill | 默认声音 | 参考 / 作品 |
|---|---|---|---|
| 总入口 | `aigc-video` | — | 负责选题、选择题、分镜确认 |
| 知识史诗 | `aigc-epic` | 🔇 无人声 | 《运气的形状》 / 《黎曼猜想》 |
| 故事化科普 | `aigc-story` | 🔇 无人声 | 《缘分》 |
| 口播干货 | `aigc-explainer` | 🎙️ 有人声 | 超哥 Agent 工作流 / 《Token 焦虑》 |

每种类型都可以切换成另一种声音模式：🎙️ 有人声（克隆配音 + 逐字点亮字幕，场景时长跟着配音走）或 🔇 无人声（配乐 + 逐字淡入字幕，画面独立讲清楚）。

## 隐私与版权说明

- `resource/` 目录（个人原始录音）**未公开**，因为声音样本属于个人隐私。
- `kb/raw/` 目录（第三方参考视频）**未公开**，版权归原作者所有；知识库里的笔记和截图均属于个人学习用途。
- 视频成片中的配音是使用本地声音克隆模型（F5-TTS）合成的，配音产物已随项目公开，供复现参考。

## 工具链

视频分析、配音克隆、音效合成的脚本在 `.tools/scripts/`（该目录整体未纳入版本控制，脚本可单独参考）：

- `token_audio.py` — macOS `say` 配音 + 8-bit 音效 + BGM 合成
- `voice_v2.py` — F5-TTS(MLX) 声音克隆 + Praat 语调/重音后期
- `soundtrack.py` — 《黎曼猜想》的配乐合成
