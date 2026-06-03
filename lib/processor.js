const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs-extra');

/**
 * 处理视频：生成片头、片尾、添加圆形 Logo 并合并
 * @param {string} inputPath 原始视频路径
 * @param {string} outputPath 输出视频路径
 * @param {object} options 配置项 { title, logoPath, fontPath }
 */
async function processVideo(inputPath, outputPath, options) {
  const { title, logoPath, fontPath } = options;
  const tempDir = path.join(path.dirname(outputPath), 'temp_proc_' + Date.now());
  await fs.ensureDir(tempDir);

  const introPath = path.join(tempDir, 'intro.mp4');
  const outroPath = path.join(tempDir, 'outro.mp4');
  const mainWithLogoPath = path.join(tempDir, 'main_logo.mp4');

  try {
    // 1. 获取视频信息
    const metadata = await new Promise((resolve, reject) => {
      ffmpeg.ffprobe(inputPath, (err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
    const duration = metadata.format.duration;

    // 2. 生成片头 (1s) - 截取前1s并添加文字
    await new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .setStartTime(0)
        .setDuration(1)
        .videoFilters([
          {
            filter: 'drawtext',
            options: {
              fontfile: fontPath,
              text: title,
              fontsize: 60,
              fontcolor: 'yellow',
              x: '(w-text_w)/2',
              y: '(h-text_h)/2',
              shadowcolor: 'black',
              shadowx: 2,
              shadowy: 2
            }
          }
        ])
        .on('end', resolve)
        .on('error', reject)
        .save(introPath);
    });

    // 3. 生成片尾 (1s) - 截取最后1s并添加文字
    await new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .setStartTime(Math.max(0, duration - 1))
        .setDuration(1)
        .videoFilters([
          {
            filter: 'drawtext',
            options: {
              fontfile: fontPath,
              text: '感谢观看',
              fontsize: 40,
              fontcolor: 'white',
              x: '(w-text_w)/2',
              y: '(h-text_h)/2'
            }
          }
        ])
        .on('end', resolve)
        .on('error', reject)
        .save(outroPath);
    });

    // 4. 为主视频添加圆形 Logo (右上角)
    // 滤镜逻辑：处理 logo 为圆形并叠加上去
    await new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .input(logoPath)
        .complexFilter([
          // 处理 Logo: 缩放并圆形化
          {
            filter: 'scale',
            options: '200:200',
            inputs: '1:v',
            outputs: 'logo_scaled'
          },
          {
            filter: 'format',
            options: 'rgba',
            inputs: 'logo_scaled',
            outputs: 'logo_rgba'
          },
          {
            filter: 'geq',
            options: {
              r: 'r(X,Y)',
              a: 'if(gt(hypot(X-W/2,Y-H/2),W/2),0,255)'
            },
            inputs: 'logo_rgba',
            outputs: 'logo_circle'
          },
          // 叠加到主视频
          {
            filter: 'overlay',
            options: {
              x: 'W-w-20',
              y: '20'
            },
            inputs: ['0:v', 'logo_circle'],
            outputs: 'v_logo'
          }
        ], 'v_logo')
        .on('end', resolve)
        .on('error', reject)
        .save(mainWithLogoPath);
    });

    // 5. 合并 Intro + MainWithLogo + Outro
    await new Promise((resolve, reject) => {
      ffmpeg()
        .input(introPath)
        .input(mainWithLogoPath)
        .input(outroPath)
        .on('end', resolve)
        .on('error', reject)
        .mergeToFile(outputPath, tempDir);
    });

  } finally {
    await fs.remove(tempDir);
  }
}

module.exports = { processVideo };
