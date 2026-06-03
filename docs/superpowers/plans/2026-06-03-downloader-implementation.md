# Video Downloader Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a video downloader module using `yt-dlp` that handles output directory creation and optional cookies.

**Architecture:** A single module `lib/downloader.js` exporting a `downloadVideo` function. It wraps `yt-dlp` command-line calls using `child_process.exec`.

**Tech Stack:** Node.js, `yt-dlp` (external), `fs-extra` for directory management.

---

### Task 1: Initialize Project Structure

**Files:**
- Create: `lib/` directory

- [ ] **Step 1: Create the lib directory**

Run: `mkdir lib`

- [ ] **Step 2: Verify directory exists**

Run: `ls lib`

---

### Task 2: Implement Downloader with TDD

**Files:**
- Create: `lib/downloader.js`
- Test: `tests/downloader.test.js`

- [ ] **Step 1: Write the failing test for downloader**

```javascript
const { expect } = require('chai');
const path = require('path');
const fs = require('fs-extra');
const { downloadVideo } = require('../lib/downloader');
const sinon = require('sinon');
const cp = require('child_process');

describe('Downloader Module', () => {
  let execStub;
  const outputDir = path.join(__dirname, '../temp/test_download');

  beforeEach(async () => {
    await fs.ensureDir(outputDir);
    execStub = sinon.stub(cp, 'exec');
  });

  afterEach(async () => {
    await fs.remove(outputDir);
    execStub.restore();
  });

  it('should call yt-dlp with correct arguments', async () => {
    const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
    execStub.yields(null, 'Successfully downloaded', '');

    await downloadVideo(url, outputDir);

    expect(execStub.calledOnce).to.be.true;
    const command = execStub.firstCall.args[0];
    expect(command).to.contain('yt-dlp');
    expect(command).to.contain(url);
    expect(command).to.contain('--restrict-filenames');
  });

  it('should include cookies parameter if cookiesPath is provided', async () => {
    const url = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
    const cookiesPath = path.join(__dirname, 'fixtures/cookies.txt');
    // Ensure the dummy cookies file exists
    await fs.ensureFile(cookiesPath);
    execStub.yields(null, 'Successfully downloaded', '');

    await downloadVideo(url, outputDir, cookiesPath);

    const command = execStub.firstCall.args[0];
    expect(command).to.contain(`--cookies "${cookiesPath}"`);
    
    await fs.remove(path.dirname(cookiesPath));
  });

  it('should reject on error', async () => {
    const url = 'invalid-url';
    execStub.yields(new Error('Download failed'), '', 'Error: invalid url');

    try {
      await downloadVideo(url, outputDir);
      expect.fail('Should have thrown an error');
    } catch (error) {
      expect(error.message).to.equal('Download failed');
    }
  });
});
```

- [ ] **Step 2: Install sinon for mocking**

Run: `npm install --save-dev sinon`

- [ ] **Step 3: Run test to verify it fails**

Run: `npx mocha tests/downloader.test.js`
Expected: FAIL (module not found or function not defined)

- [ ] **Step 4: Implement minimal code in lib/downloader.js**

```javascript
const { exec } = require('child_process');
const path = require('path');
const fs = require('fs-extra');

async function downloadVideo(url, outputDir, cookiesPath = null) {
  await fs.ensureDir(outputDir);
  return new Promise((resolve, reject) => {
    let command = `yt-dlp -o "${path.join(outputDir, '%(title)s.%(ext)s')}" --restrict-filenames "${url}"`;
    if (cookiesPath && fs.existsSync(cookiesPath)) {
      command += ` --cookies "${cookiesPath}"`;
    }
    
    exec(command, (error, stdout, stderr) => {
      if (error) {
        return reject(error);
      }
      resolve(stdout);
    });
  });
}

module.exports = { downloadVideo };
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `npx mocha tests/downloader.test.js`
Expected: PASS

- [ ] **Step 6: Commit changes**

```bash
git add lib/downloader.js tests/downloader.test.js package.json package-lock.json
git commit -m "feat: add downloader module with tests"
```
