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
