# 2026-06-03 FFmpeg Processor Design

## Goal
Implement a video processor that adds a circular logo, an intro (first 1s with title), and an outro (last 1s blurred with "Thanks for watching") in a single FFmpeg pass.

## Architecture
The `lib/processor.js` module will export a `processVideo` function. It will first use `ffprobe` to gather metadata (duration, width, height) and then use `fluent-ffmpeg` to execute a complex filtergraph.

## Filtergraph Logic
1.  **Intro (0-1s)**:
    - `trim=0:1`, `setpts=PTS-STARTPTS`
    - `drawtext`: Centered title from options.
2.  **Main Body**:
    - The original video.
3.  **Outro (Last 1s)**:
    - `trim=start=DURATION-1`, `setpts=PTS-STARTPTS`
    - `boxblur=20:10`
    - `drawtext`: "Thanks for watching" centered.
4.  **Concatenation**:
    - `concat` filter to join [Intro] + [Main] + [Outro].
5.  **Circular Logo**:
    - Second input (logo) is scaled and processed with `geq` filter to create a circular alpha mask.
    - `overlay` at `W-w-10:10` (top-right).

## Error Handling
- Validate existence of input video, logo, and font.
- Throw descriptive errors if FFmpeg fails.

## Testing Strategy
- Mock `fluent-ffmpeg` or use a tiny dummy video for integration tests.
- Verify `ffprobe` is called.
- Verify the final command contains expected filters.
