const path = require('path');
const fs = require('fs-extra');
const { downloadVideo } = require('./lib/downloader');
const { processVideo } = require('./lib/processor');
const { generateThumbnails } = require('./lib/thumbnailer');
const { uploadToDouyin, uploadToBilibili } = require('./lib/uploader');
const config = require('./config.json');

/**
 * 处理单个视频的完整流程
 */
async function runWorkflow(videoSource, isUrl = false) {
  const outputDir = path.resolve(config.outputDir);
  const tempDir = path.resolve(config.tempDir);
  await fs.ensureDir(outputDir);
  await fs.ensureDir(tempDir);

  let inputVideoPath = videoSource;
  let title = path.basename(videoSource, path.extname(videoSource));

  try {
    // 1. 下载 (如果是 URL)
    if (isUrl) {
      console.log(`正在从 URL 下载视频: ${videoSource}`);
      const cookiesPath = path.resolve('cookies.txt');
      await downloadVideo(videoSource, tempDir, fs.existsSync(cookiesPath) ? cookiesPath : null);
      // 寻找下载的文件 (通常是最大的那个)
      const files = await fs.readdir(tempDir);
      const videoFiles = files.filter(f => ['.mp4', '.mkv', '.webm'].includes(path.extname(f)));
      inputVideoPath = path.join(tempDir, videoFiles[0]);
      title = path.basename(inputVideoPath, path.extname(inputVideoPath));
    }

    const processedVideoPath = path.join(outputDir, `processed_${title}.mp4`);
    const thumbDir = path.join(outputDir, `thumbs_${title}`);

    // 2. 剪辑
    console.log(`正在剪辑视频: ${title}`);
    await processVideo(inputVideoPath, processedVideoPath, {
      title,
      logoPath: path.resolve(config.logoPath),
      fontPath: path.resolve(config.fontPath)
    });

    // 3. 生成封面
    console.log(`正在生成封面: ${title}`);
    await generateThumbnails(processedVideoPath, thumbDir, {
      title,
      fontPath: path.resolve(config.fontPath)
    });

    // 4. 上传
    console.log(`正在上传到抖音: ${title}`);
    await uploadToDouyin(processedVideoPath, path.join(thumbDir, 'thumb_3_4.jpg'), {
      profileDir: path.resolve(config.douyinProfile),
      title
    });

    console.log(`正在上传到 Bilibili: ${title}`);
    await uploadToBilibili(processedVideoPath, path.join(thumbDir, 'thumb_4_3.jpg'), {
      profileDir: path.resolve(config.bilibiliProfile),
      title
    });

    console.log(`视频处理与上传完成: ${title}`);

  } catch (err) {
    console.error(`处理视频失败 (${title}):`, err);
  }
}

/**
 * 主函数
 */
async function main() {
  const arg = process.argv[2];
  if (!arg) {
    console.log('用法: node main.js <URL | 文件路径 | 文件夹路径>');
    return;
  }

  if (arg.startsWith('http')) {
    await runWorkflow(arg, true);
  } else if (fs.statSync(arg).isDirectory()) {
    const files = await fs.readdir(arg);
    for (const file of files) {
      if (['.mp4', '.mov', '.mkv'].includes(path.extname(file).toLowerCase())) {
        await runWorkflow(path.join(arg, file), false);
      }
    }
  } else {
    await runWorkflow(arg, false);
  }
}

main();
