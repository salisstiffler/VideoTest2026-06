# FFmpeg Processor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a video processor that adds a circular logo, intro (title), and outro (blurred) in a single FFmpeg pass.

**Architecture:** Uses `fluent-ffmpeg` complex filtergraphs. Fetches metadata via `ffprobe` first to handle relative trims (outro).

**Tech Stack:** Node.js, `fluent-ffmpeg`, `fs-extra`.

---

### Task 1: Setup Test Infrastructure and Basic Structure

**Files:**
- Create: `lib/processor.js`
- Test: `tests/processor.test.js`

- [ ] **Step 1: Write the failing test for basic processor structure**

```javascript
const { expect } = require('chai');
const processor = require('../lib/processor');

describe('Processor', () => {
  it('should export processVideo function', () => {
    expect(processor.processVideo).to.be.a('function');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test tests/processor.test.js`
Expected: FAIL (module not found or function missing)

- [ ] **Step 3: Create lib/processor.js with placeholder**

```javascript
async function processVideo(inputPath, outputPath, options) {
  // TODO
}

module.exports = { processVideo };
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test tests/processor.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add lib/processor.js tests/processor.test.js
git commit -m "chore: setup processor structure and tests"
```

---

### Task 2: Implement Metadata Retrieval

**Files:**
- Modify: `lib/processor.js`
- Test: `tests/processor.test.js`

- [ ] **Step 1: Write failing test for metadata retrieval**

```javascript
const sinon = require('sinon');
const ffmpeg = require('fluent-ffmpeg');

it('should fetch video metadata using ffprobe', async () => {
  const ffprobeStub = sinon.stub(ffmpeg, 'ffprobe').yields(null, {
    format: { duration: 10 },
    streams: [{ width: 1920, height: 1080 }]
  });
  
  // We'll need to mock the rest of ffmpeg to avoid errors
  const saveStub = sinon.stub().yields(null);
  const complexFilterStub = sinon.stub().returns({ save: saveStub });
  const inputStub = sinon.stub(ffmpeg.prototype, 'input').returns({ complexFilter: complexFilterStub });

  await processor.processVideo('in.mp4', 'out.mp4', { title: 'Test' });
  
  expect(ffprobeStub.calledOnce).to.be.true;
  ffprobeStub.restore();
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test tests/processor.test.js`
Expected: FAIL (ffprobe not called)

- [ ] **Step 3: Implement ffprobe call in lib/processor.js**

```javascript
const ffmpeg = require('fluent-ffmpeg');
const { promisify } = require('util');
const ffprobe = promisify(ffmpeg.ffprobe);

async function processVideo(inputPath, outputPath, options) {
  const metadata = await ffprobe(inputPath);
  const duration = metadata.format.duration;
  // ... rest to come
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test tests/processor.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add lib/processor.js tests/processor.test.js
git commit -m "feat: implement metadata retrieval in processor"
```

---

### Task 3: Construct Complex Filtergraph

**Files:**
- Modify: `lib/processor.js`
- Test: `tests/processor.test.js`

- [ ] **Step 1: Write failing test for filtergraph string**

```javascript
it('should construct correct complex filtergraph', async () => {
  // Mock ffmpeg to capture complexFilter argument
  const complexFilterSpy = sinon.spy();
  // ... (setup mocks as in Task 2)
  
  await processor.processVideo('in.mp4', 'out.mp4', { 
    title: 'My Video',
    logoPath: 'logo.png',
    fontPath: 'font.ttf'
  });

  const filterArg = complexFilterSpy.firstCall.args[0];
  expect(filterArg).to.contain('trim=0:1');
  expect(filterArg).to.contain('boxblur');
  expect(filterArg).to.contain('drawtext');
  expect(filterArg).to.contain('geq');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test tests/processor.test.js`
Expected: FAIL

- [ ] **Step 3: Implement complex filtergraph logic**

```javascript
// In lib/processor.js
async function processVideo(inputPath, outputPath, options) {
  const metadata = await ffprobe(inputPath);
  const duration = metadata.format.duration;
  const { title, logoPath, fontPath } = options;

  const filters = [
    // Intro
    {
      filter: 'trim', options: { duration: 1 },
      inputs: '0:v', outputs: 'intro_v'
    },
    {
      filter: 'drawtext',
      options: {
        text: title,
        fontfile: fontPath,
        fontsize: 48,
        fontcolor: 'white',
        x: '(w-text_w)/2',
        y: '(h-text_h)/2'
      },
      inputs: 'intro_v', outputs: 'intro_vt'
    },
    // Main video (simplified for now)
    // Outro
    {
      filter: 'trim', options: { start: duration - 1, end: duration },
      inputs: '0:v', outputs: 'outro_v'
    },
    {
      filter: 'boxblur', options: '20:10',
      inputs: 'outro_v', outputs: 'outro_vb'
    },
    // ... Logo masking ...
    // Concat ...
  ];

  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .input(logoPath)
      .complexFilter(filters, 'v_final')
      .save(outputPath)
      .on('end', resolve)
      .on('error', reject);
  });
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test tests/processor.test.js`
Expected: PASS (after fixing mocks)

- [ ] **Step 5: Commit**

```bash
git add lib/processor.js tests/processor.test.js
git commit -m "feat: implement complex filtergraph logic"
```

---

### Task 4: Circular Logo and Final Polish

**Files:**
- Modify: `lib/processor.js`
- Test: `tests/processor.test.js`

- [ ] **Step 1: Write test for circular logo filter**

```javascript
expect(filterArg).to.contain("geq=r='r(X,Y)':a='if(gt(hypot(X-W/2,Y-H/2),W/2),0,255)'");
```

- [ ] **Step 2: Run test to verify it fails**

- [ ] **Step 3: Implement circular logo and full concat logic**

- [ ] **Step 4: Run test to verify it passes**

- [ ] **Step 5: Commit**

```bash
git add lib/processor.js
git commit -m "feat: complete processor with circular logo and concat"
```
