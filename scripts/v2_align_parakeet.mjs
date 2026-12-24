import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const HOME = os.homedir().replace(/\\/g, '/');
const SHERPA_CANDIDATES = [
  `${HOME}/.cache/hyperframes/optional/sherpa-onnx-node@1.13.8-win32-x64/node_modules/sherpa-onnx-node`,
  `${HOME}/.cache/hyperframes/optional/sherpa-onnx-node/node_modules/sherpa-onnx-node`,
];

function loadSherpa() {
  for (const p of SHERPA_CANDIDATES) {
    if (fs.existsSync(p)) return require(p);
  }
  return require('sherpa-onnx-node');
}

function decodeClip(sherpa, recognizer, wavPath, offsetSec, canonText) {
  const tmp16k = path.join(os.tmpdir(), `pk16_${process.pid}_${Math.random().toString(36).slice(2, 8)}.wav`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.resolve(wavPath), '-ar', '16000', '-ac', '1', '-sample_fmt', 's16', tmp16k]);
  let result;
  try {
    const wave = sherpa.readWave(tmp16k);
    const stream = recognizer.createStream();
    stream.acceptWaveform({ sampleRate: wave.sampleRate, samples: wave.samples });
    recognizer.decode(stream);
    result = recognizer.getResult(stream);
  } finally {
    if (fs.existsSync(tmp16k)) fs.unlinkSync(tmp16k);
  }

  const asrWords = [];
  for (let i = 0; i < result.tokens.length; i++) {
    const tok = result.tokens[i];
    const t = Number(result.timestamps[i]) + offsetSec;
    if (tok.startsWith(' ') || asrWords.length === 0) {
      if (tok.trim() === '' && asrWords.length > 0 && result.tokens[i + 1] && !result.tokens[i + 1].startsWith(' ')) {
        asrWords.push({ text: '', start: t, end: t + 0.10 });
      } else if (tok.trim() !== '') {
        asrWords.push({ text: tok.trim(), start: t, end: t + 0.14 });
      }
    } else {
      const w = asrWords[asrWords.length - 1];
      w.text += tok;
      w.end = t + 0.12;
    }
  }
  for (let i = 0; i < asrWords.length - 1; i++) {
    if (asrWords[i].end > asrWords[i + 1].start - 0.01) {
      asrWords[i].end = Math.max(asrWords[i].start + 0.06, asrWords[i + 1].start - 0.01);
    }
  }

  const canonWords = (canonText || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (!canonWords.length || !asrWords.length) {
    return { text: result.text, words: asrWords };
  }
  if (canonWords.length === asrWords.length) {
    return {
      text: result.text,
      words: asrWords.map((w, i) => ({
        text: canonWords[i],
        start: Number(w.start.toFixed(3)),
        end: Number(w.end.toFixed(3)),
      })),
    };
  }

  const mapped = [];
  const tEnd = asrWords[asrWords.length - 1].end;
  for (let i = 0; i < canonWords.length; i++) {
    const lo = Math.min(asrWords.length - 1, Math.floor((i / canonWords.length) * asrWords.length));
    const hi = Math.min(asrWords.length - 1, Math.ceil(((i + 1) / canonWords.length) * asrWords.length) - 1);
    const s = Number(asrWords[lo].start.toFixed(3));
    const e = Number(Math.max(s + 0.06, (asrWords[hi] ? asrWords[hi].end : tEnd)).toFixed(3));
    mapped.push({ text: canonWords[i], start: s, end: e });
  }
  for (let i = 0; i < mapped.length - 1; i++) {
    if (mapped[i].end > mapped[i + 1].start - 0.01) {
      mapped[i].end = Number(Math.max(mapped[i].start + 0.05, mapped[i + 1].start - 0.01).toFixed(3));
    }
  }
  return { text: result.text, words: mapped };
}

function main() {
  const args = process.argv.slice(2);
  let beatsJson = null;
  let wavArg = null;
  let outArg = null;
  let canonArg = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--beats') beatsJson = args[++i];
    else if (args[i] === '--out') outArg = args[++i];
    else if (!wavArg) wavArg = args[i];
    else if (!outArg) outArg = args[i];
    else if (!canonArg) canonArg = args[i];
  }
  if (!outArg || (!beatsJson && !wavArg)) {
    console.error('Usage: node v2_align_parakeet.mjs --beats <manifest.json> --out <out.json> OR <wav> <out.json> [canon.txt]');
    process.exit(2);
  }

  const modelDir = `${HOME}/.cache/hyperframes/parakeet/parakeet-tdt-0.6b-v3-int8`;
  if (!fs.existsSync(modelDir)) {
    console.error(`Missing Parakeet model dir: ${modelDir}`);
    process.exit(3);
  }

  const sherpa = loadSherpa();
  const recognizer = new sherpa.OfflineRecognizer({
    featConfig: { sampleRate: 16000, featureDim: 80 },
    modelConfig: {
      transducer: {
        encoder: `${modelDir}/encoder.int8.onnx`,
        decoder: `${modelDir}/decoder.int8.onnx`,
        joiner: `${modelDir}/joiner.int8.onnx`,
      },
      tokens: `${modelDir}/tokens.txt`,
      numThreads: 2,
      provider: 'cpu',
      debug: 0,
      modelType: 'nemo_transducer',
    },
  });

  let allWords = [];
  let asrText = [];
  const beatOut = [];

  if (beatsJson) {
    const manifest = JSON.parse(fs.readFileSync(path.resolve(beatsJson), 'utf8'));
    for (const b of manifest.beats) {
      const res = decodeClip(sherpa, recognizer, b.wav, b.start, b.spoken || b.text);
      const tagged = res.words.map((w) => ({ ...w, beat: b.id }));
      allWords.push(...tagged);
      asrText.push(res.text);
      beatOut.push({
        id: b.id,
        start: Number(b.start.toFixed(3)),
        end: Number(b.end.toFixed(3)),
        words: tagged,
      });
    }
  } else {
    const canon = canonArg && fs.existsSync(canonArg)
      ? fs.readFileSync(canonArg, 'utf8').replace(/\[pause\]/gi, ' ')
      : '';
    const res = decodeClip(sherpa, recognizer, wavArg, 0, canon);
    allWords = res.words;
    asrText = [res.text];
  }

  fs.mkdirSync(path.dirname(path.resolve(outArg)), { recursive: true });
  fs.writeFileSync(outArg, JSON.stringify({
    text: asrText.join(' ').trim(),
    wordCount: allWords.length,
    beats: beatOut,
    words: allWords,
  }, null, 2), 'utf8');
  console.log(JSON.stringify({ ok: true, wordCount: allWords.length, beats: beatOut.length, durationEnd: allWords.at(-1)?.end ?? 0 }));
}

main();
