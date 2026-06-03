# 视频自动化剪辑与发布工具 (Video Auto Workflow)

这是一个基于 Node.js, FFmpeg, yt-dlp 和 Playwright 的全自动化视频处理工具。它可以自动下载视频（或处理本地视频）、添加圆形 Logo、生成片头片尾、生成封面，并自动上传到抖音和 Bilibili。

## 1. 环境要求
- **Node.js**: v16+
- **FFmpeg**: 已安装并添加到系统环境变量
- **yt-dlp**: 已安装 (脚本会自动调用)
- **Playwright 浏览器**: `npx playwright install chromium`

## 2. 安装
```bash
npm install
```

## 3. 首次使用：登录账号
运行以下脚本，在弹出的浏览器中手动扫码登录账号，完成后关闭浏览器：
- **登录抖音**: `node login.js douyin`
- **登录 B站**: `node login.js bilibili`
*登录信息将保存在 `profiles/` 目录下，后续无需重复登录。*

## 4. 使用方法

### 处理网络视频 (YouTube 等)
```bash
node main.js "https://www.youtube.com/watch?v=xxxx"
```
*提示：如果有 YouTube 的 `cookies.txt`，请放在项目根目录下。*

### 批量处理本地文件夹
```bash
node main.js "C:/Users/Videos/MyFolder"
```

### 处理单个本地文件
```bash
node main.js "C:/Users/Videos/video.mp4"
```

## 5. 功能说明
- **片头 (Intro)**: 自动截取视频前 1s，叠加视频标题（黄色醒目字体）。
- **圆形 Logo**: 自动将 `assets/logo.png` 处理为圆形，叠加在右上角。
- **片尾 (Outro)**: 截取最后 1s，叠加“感谢观看”字样。
- **封面**: 在视频 20% 处截取，生成 **3:4 (900x1200)** 和 **4:3 (1200x900)** 两张封面。
- **自动上传**: 自动填写标题，上传视频和封面（上传逻辑目前为半自动化预览，建议在脚本运行后观察）。

## 6. 配置
修改 `config.json` 可以调整：
- `logoPath`: Logo 图片路径。
- `fontPath`: 字体路径 (默认使用系统微软雅黑)。
## 7. 接下来你需要做的事情

1.  **准备账号登录 (必须)**:
    运行以下命令完成首次扫码登录，否则自动化上传会失败：
    - `node login.js douyin`
    - `node login.js bilibili`
2.  **替换 Logo**:
    将你自己的 Logo 图片重命名为 `logo.png` 并替换 `assets/logo.png`。
3.  **准备 YouTube Cookies (可选)**:
    如果你需要下载受限的 YouTube 视频，请将导出的 `cookies.txt` 放在项目根目录。
4.  **开始处理**:
    使用 `node main.js <地址>` 开始你的自动化流程。
