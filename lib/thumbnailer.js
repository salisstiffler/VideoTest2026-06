const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs-extra');

/**
 * 封面生成模块
 * @param {string} videoPath 原始视频路径
 * @param {string} outputDir 输出目录
 * @param {object} options 配置项 { title, fontPath }
 */
async function generateThumbnails(videoPath, outputDir, options) {
  const { title, fontPath } = options;
  await fs.ensureDir(outputDir);

  // 1. 获取视频元数据以计算 20% 处的时间戳
  const metadata = await new Promise((resolve, reject) => {
    ffmpeg.ffprobe(videoPath, (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });

  const duration = metadata.format.duration;
  const timestamp = duration * 0.2;

  // 定义需要生成的尺寸和比例
  const configs = [
    { name: 'thumb_3_4.jpg', width: 900, height: 1200 },
    { name: 'thumb_4_3.jpg', width: 1200, height: 900 }
  ];

  for (const config of configs) {
    const outputPath = path.join(outputDir, config.name);
    await new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .seekInput(timestamp)
        .frames(1)
        .videoFilters([
          // 缩放并裁剪以填充目标尺寸 (Crop to fill)
          {
            filter: 'scale',
            options: `${config.width}:${config.height}:force_original_aspect_ratio=increase`
          },
          {
            filter: 'crop',
            options: `${config.width}:${config.height}`
          },
          // 叠加高对比度标题文字
          {
            filter: 'drawtext',
            options: {
              fontfile: fontPath,
              text: title,
              fontsize: 70,
              fontcolor: 'white',
              x: '(w-text_w)/2',
              y: 'h-text_h-120',
              shadowcolor: 'black',
              shadowx: 4,
              shadowy: 4
            }
          }
        ])
        .on('end', resolve)
        .on('error', (err) => {
          console.error(`Error generating ${config.name}:`, err);
          reject(err);
        })
        .save(outputPath);
    });
  }
}

module.exports = { generateThumbnails };
