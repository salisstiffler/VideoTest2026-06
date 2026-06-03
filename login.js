const { ensureLogin } = require('./lib/uploader');
const config = require('./config.json');
const path = require('path');

async function runLogin() {
  const platform = process.argv[2];
  if (platform === 'douyin') {
    await ensureLogin(path.resolve(config.douyinProfile), 'https://creator.douyin.com/');
  } else if (platform === 'bilibili') {
    await ensureLogin(path.resolve(config.bilibiliProfile), 'https://member.bilibili.com/');
  } else {
    console.log('用法: node login.js [douyin | bilibili]');
  }
}

runLogin();
