const cp = require('child_process');
const path = require('path');
const fs = require('fs-extra');

async function downloadVideo(url, outputDir, cookiesPath = null) {
  await fs.ensureDir(outputDir);
  return new Promise((resolve, reject) => {
    let command = `yt-dlp -o "${path.join(outputDir, '%(title)s.%(ext)s')}" --restrict-filenames "${url}"`;
    if (cookiesPath && fs.existsSync(cookiesPath)) {
      command += ` --cookies "${cookiesPath}"`;
    }
    
    cp.exec(command, (error, stdout, stderr) => {
      if (error) {
        return reject(error);
      }
      resolve(stdout);
    });
  });
}

module.exports = { downloadVideo };
