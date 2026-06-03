# 视频自动剪辑与发布工作流实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个自动化工具，支持从 URL 或本地路径获取视频，进行剪辑（添加片头片尾、圆形 Logo、生成封面），并自动上传至抖音和 Bilibili。

**Architecture:** 模块化设计，分为输入管理、FFmpeg 处理器、封面生成器和 Playwright 上传器。使用持久化浏览器配置文件处理登录。

**Tech Stack:** Node.js, FFmpeg, yt-dlp, Playwright, fluent-ffmpeg.

---

### Task 1: 项目初始化与基础配置

**Files:**
- Create: `package.json`
- Create: `config.json`
- Create: `.gitignore`

- [ ] **Step 1: 初始化 package.json**
```json
{
  "name": "video-auto-workflow",
  "version": "1.0.0",
  "description": "Auto video processing and uploading",
  "main": "main.js",
  "scripts": {
    "start": "node main.js",
    "test": "mocha tests/**/*.test.js"
  },
  "dependencies": {
    "fluent-ffmpeg": "^2.1.3",
    "playwright": "^1.49.0",
    "fs-extra": "^11.2.0",
    "axios": "^1.7.9"
  },
  "devDependencies": {
    "mocha": "^10.2.0",
    "chai": "^4.3.7"
  }
}
```

- [ ] **Step 2: 创建基础配置文件 config.json**
```json
{
  "logoPath": "assets/logo.png",
  "fontPath": "assets/fonts/SourceHanSans-Bold.otf",
  "outputDir": "output",
  "tempDir": "temp",
  "profilesDir": "profiles",
  "douyinProfile": "profiles/douyin",
  "bilibiliProfile": "profiles/bilibili"
}
```

- [ ] **Step 3: 安装依赖**
Run: `npm install`

- [ ] **Step 4: 提交**
```bash
git add .
git commit -m "chore: init project and config"
```

---

### Task 2: 视频下载模块 (Downloader)

**Files:**
- Create: `lib/downloader.js`
- Test: `tests/downloader.test.js`

- [ ] **Step 1: 编写 downloader.js**
```javascript
const { exec } = require('child_process');
const path = require('path');

async function downloadVideo(url, outputDir, cookiesPath = null) {
  return new Promise((resolve, reject) => {
    let command = `yt-dlp -o "${path.join(outputDir, '%(title)s.%(ext)s')}" "${url}"`;
    if (cookiesPath) {
      command += ` --cookies "${cookiesPath}"`;
    }
    exec(command, (error, stdout, stderr) => {
      if (error) reject(error);
      else resolve(stdout);
    });
  });
}

module.exports = { downloadVideo };
```

- [ ] **Step 2: 编写测试用例并运行**
```javascript
const { downloadVideo } = require('../lib/downloader');
// 测试逻辑...
```

- [ ] **Step 3: 提交**
```bash
git add lib/downloader.js
git commit -m "feat: add downloader module"
```

---

### Task 3: FFmpeg 处理器 - Logo 圆形化与叠加

**Files:**
- Create: `lib/processor.js`

- [ ] **Step 1: 实现 Logo 圆形化处理逻辑**
使用 FFmpeg 滤镜链：`[1:v]format=rgba,geq=r='r(X,Y)':a='if(gt(hypot(X-W/2,Y-H/2),W/2),0,255)'[logo];[0:v][logo]overlay=W-w-10:10`。

- [ ] **Step 2: 实现片头片尾合并逻辑**
使用 `fluent-ffmpeg` 的 `mergeAdd` 或 `complexFilter`。

- [ ] **Step 3: 提交**
```bash
git add lib/processor.js
git commit -m "feat: implement ffmpeg processing with circular logo"
```

---

### Task 4: 封面生成模块 (Thumbnailer)

**Files:**
- Create: `lib/thumbnailer.js`

- [ ] **Step 1: 实现帧提取与文字叠加**
提取视频 20% 处的帧，并使用 `drawtext` 滤镜添加标题。

- [ ] **Step 2: 提交**
```bash
git add lib/thumbnailer.js
git commit -m "feat: add thumbnail generator"
```

---

### Task 5: Playwright 上传模块 (Uploader)

**Files:**
- Create: `lib/uploader.js`

- [ ] **Step 1: 实现抖音上传逻辑**
- [ ] **Step 2: 实现 Bilibili 上传逻辑**

- [ ] **Step 3: 提交**
```bash
git add lib/uploader.js
git commit -m "feat: add playwright uploaders"
```

---

### Task 6: 主程序集成 (Main)

**Files:**
- Create: `main.js`

- [ ] **Step 1: 串联所有模块逻辑**
- [ ] **Step 2: 实现文件夹扫描逻辑**

- [ ] **Step 3: 提交**
```bash
git add main.js
git commit -m "feat: integrate all modules in main.js"
```
