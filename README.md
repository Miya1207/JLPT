# JLPT 备考站

个人备考用的静态网站：从五十音到 N1。直接用 GitHub Pages 部署，不需要构建。

- 打开方式：Settings → Pages → Deploy from a branch → `main` / `(root)`
- 学习记录只保存在浏览器本地，可在“我的”页开启跨设备同步，或导出、导入备份
- 不要把 API 密钥写进代码或提交到仓库

| 位置 | 内容 |
|---|---|
| `content/kana.js`、`kanji.js`、`sounds.js` | 五十音字源、中日汉字对照、辨音词对 |
| `content/grammar.js` | 语法目录：62 课 310 个句型的接续、例句和过关题 |
| `content/d5–d1.js` | 每个句型的详细讲解、变形、常见错误和当场练习 |
| `content/exams.js` | 阶段测试和模拟试卷，含听力原文 |
| `content/w5–w1.js` | N5 到 N1 词库 |
| `content/guide.js`、`method.js` | 考试规则、学习方法 |
| `js/plan.js` | 自适应计划和进度预测 |
| `js/vocab.js`、`drill.js`、`quiz.js` | 单词复习、自动出题、错题本 |
| `js/exam.js` | 听力精听、阅读、模考 |
| `js/ai.js`、`sync.js` | 可选的 AI 连接、跨设备加密同步 |
| `audio/` | 听力、语法例句（`audio/g`）、五十音和辨音录音 |

## 来源和许可

- **词库**：改编自 egg rolls 的 [anki-jlpt-decks](https://github.com/5mdld/anki-jlpt-decks)，[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans)。所做修改：只取文字部分，不含录音；每词保留最多两条例句和一条关联词；注音改为本站的标记格式。**因此本站只能用于非商业用途。**
- **复习算法**：[ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)（MIT）。二维码：[jsQR](https://github.com/cozmo/jsQR)（Apache 2.0）、[qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator)（MIT）。
- **听力和例句录音**：由 [Kokoro](https://github.com/hexgrad/kokoro)（Apache 2.0）合成，再按 [Open JTalk](https://open-jtalk.sp.nitech.ac.jp/) 推算的标准语音调校正。
- **五十音和辨音录音**：Open JTalk，HTS Voice “Mei”，Copyright (c) 2009-2018 Nagoya Institute of Technology，CC BY 3.0。
- **题目、文章、听力脚本、语法讲解**：原创练习材料，不是考试真题。

本项目与日本语能力测试主办方（国际交流基金会、日本国际教育支援协会）无关。
