---
name: video-auto-workflow
description: 将视频剪辑并上传。使用此 skill 自动化处理本地或网络视频，包括添加圆形 logo、生成片头片尾、生成封面并自动发布到抖音和 Bilibili。
---

# Video Auto Workflow Skill

当用户要求“将***视频剪辑并上传”时，使用此 skill 调用已实现的自动化工作流。

## 工作流说明

此工作流执行以下操作：
1. **获取源文件**：如果是 URL 则下载，如果是文件夹则批量处理，如果是文件则直接处理。
2. **视频剪辑**：
   - 截取前 1s 作为片头并添加标题。
   - 在右上角添加圆形 Logo。
   - 截取最后 1s 作为片尾并添加“感谢观看”。
3. **封面生成**：生成 3:4 和 4:3 比例的封面并叠加标题。
4. **自动上传**：使用 Playwright 自动上传至抖音和 Bilibili。

## 使用方法

### 1. 确保环境就绪
确保当前目录在 `D:\videoTest`。

### 2. 执行命令
使用 `run_shell_command` 执行 `main.js`。

**命令模板**:
```bash
node main.js "<VIDEO_SOURCE>"
```

### 3. 注意事项
- 如果用户尚未登录，引导用户运行 `node login.js douyin` 或 `node login.js bilibili`。
- 如果需要处理特定 Logo，确保 `assets/logo.png` 已更新。
- 处理过程中会产生临时文件，完成后会自动清理。

## 故障排除
- **上传失败**：通常是由于 Session 过期。提示用户重新运行登录助手。
- **FFmpeg 错误**：检查 FFmpeg 是否在系统路径中，或输入视频格式是否受支持。
