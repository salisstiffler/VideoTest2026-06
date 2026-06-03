const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs-extra');

/**
 * 助手函数：确保登录状态
 * @param {string} profileDir 
 * @param {string} url 
 */
async function ensureLogin(profileDir, url) {
  const browser = await chromium.launchPersistentContext(profileDir, {
    headless: false,
    viewport: { width: 1280, height: 800 }
  });
  const page = await browser.newPage();
  await page.goto(url);
  console.log(`请在浏览器中完成登录并点击发布页面，然后关闭浏览器...`);
  // 简单起见，这里让用户手动操作
  await page.waitForTimeout(60000); // 等待1分钟，或者直到手动关闭
  await browser.close();
}

/**
 * 上传到抖音
 */
async function uploadToDouyin(videoPath, thumbPath, options) {
  const { profileDir, title } = options;
  const browser = await chromium.launchPersistentContext(profileDir, {
    headless: false,
    viewport: { width: 1280, height: 800 }
  });
  const page = await browser.newPage();

  try {
    await page.goto('https://creator.douyin.com/creator-micro/content/upload');
    
    // 检查是否在登录页
    if (page.url().includes('login')) {
      throw new Error('抖音未登录，请先运行登录助手完成登录。');
    }

    // 上传视频
    const fileInput = await page.waitForSelector('input[type="file"]');
    await fileInput.setInputFiles(videoPath);

    // 等待上传完成（出现标题输入框）
    await page.waitForSelector('.title-input-editor', { timeout: 60000 });
    
    // 输入标题
    await page.fill('.title-input-editor', title);

    // 上传封面 (需要点击“编辑封面”并上传)
    // 注意：抖音封面上传逻辑较复杂，这里简化，假设使用自动生成的封面或者后续完善
    
    // 点击发布 (按钮文字：发布)
    // await page.click('button:has-text("发布")');
    console.log('抖音上传模拟完成，请手动检查或完善点击发布逻辑。');

  } finally {
    await page.waitForTimeout(5000);
    await browser.close();
  }
}

/**
 * 上传到 Bilibili
 */
async function uploadToBilibili(videoPath, thumbPath, options) {
  const { profileDir, title } = options;
  const browser = await chromium.launchPersistentContext(profileDir, {
    headless: false,
    viewport: { width: 1280, height: 800 }
  });
  const page = await browser.newPage();

  try {
    await page.goto('https://member.bilibili.com/platform/upload/video/frame');

    // 检查登录
    await page.waitForTimeout(3000);
    if (page.url().includes('login')) {
      throw new Error('Bilibili 未登录，请先运行登录助手。');
    }

    // 上传视频
    const fileInput = await page.waitForSelector('input[type="file"]');
    await fileInput.setInputFiles(videoPath);

    // 等待解析并填写信息
    await page.waitForSelector('.video-title input', { timeout: 60000 });
    await page.fill('.video-title input', title);

    // 上传封面
    if (thumbPath && fs.existsSync(thumbPath)) {
      // B站封面上传逻辑...
    }

    // 点击提交
    // await page.click('.submit-container .submit-btn');
    console.log('Bilibili 上传模拟完成。');

  } finally {
    await page.waitForTimeout(5000);
    await browser.close();
  }
}

module.exports = { uploadToDouyin, uploadToBilibili, ensureLogin };
