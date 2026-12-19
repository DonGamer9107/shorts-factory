#!/usr/bin/env python3
"""
ingest_facts.py — Real File & Dataset Learning Extractor for story-shorts-studio.
Reads user files (.txt, .md, .csv, .tsv, .json, .docx, .pdf, source code, logs)
and writes structured, citation-tagged facts into JSON and Markdown without
dumping raw documents into model context.
"""
import argparse
import csv
import importlib.util
import json
import pathlib
import re
import shutil
import statistics
import subprocess
import sys
import xml.etree.ElementTree as ET
import zipfile

TEXT_EXTS = {
    '.txt', '.md', '.markdown', '.json', '.log', '.yaml', '.yml',
    '.py', '.js', '.ts', '.jsx', '.tsx', '.html', '.css', '.sql', '.srt',
}
DATA_EXTS = {'.csv', '.tsv'}
FACT_VERBS = re.compile(
    r'\b(found|showed|shows|proved|reveals?|discovered|increased|decreased|dropped|'
    r'rose|fell|saved|cost|built|invented|created|launched|failed|caused|because|ratio|'
    r'percent|million|billion|crore|lakh|percent|average|median|total)\b',
    re.I,
)
NUM_TOKEN = re.compile(r'(?:[$₹€£]?\d[\d,]*(?:\.\d+)?%?(?:\s*(?:%|x|times|crore|lakh|million|billion|k|m|b|km|kg|s|ms|hrs?|years?|days?))?|\b(?:1[5-9]\d\d|20[0-3]\d)\b)', re.I)


def iter_files(inputs):
    """Expand input files and directories into sorted file paths."""
    seen, out = set(), []
    skip_dirs = {'.git', 'node_modules', '__pycache__', '.venv', 'venv', 'dist', 'build'}
    for raw in inputs:
        p = pathlib.Path(raw).resolve()
        if not p.exists():
            print(f'Warning: path not found, skipping: {raw}', file=sys.stderr)
            continue
        if p.is_file():
            items = [p]
        else:
            items = []
            for item in sorted(p.rglob('*')):
                if not item.is_file():
                    continue
                rel_parts = item.relative_to(p).parts[:-1]
                if any(part.startswith('.') or part in skip_dirs for part in rel_parts):
                    continue
                items.append(item)
        for item in items:
            if item not in seen:
                seen.add(item)
                out.append(item)
    return out


def extract_docx_lines(path):
    """Extract paragraph lines from a .docx archive using stdlib zipfile + XML."""
    lines = []
    with zipfile.ZipFile(path) as zf:
        if 'word/document.xml' not in zf.namelist():
            return lines
        root = ET.fromstring(zf.read('word/document.xml'))
        for p in root.iter('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p'):
            txt = ''.join(t.text for t in p.iter('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}t') if t.text)
            if txt.strip():
                lines.append(txt.strip())
    return lines


def extract_pdf_lines(path):
    """Extract lines from PDF via pypdf, PyMuPDF, pdfplumber, or pdftotext CLI."""
    if importlib.util.find_spec('pypdf'):
        import pypdf
        reader = pypdf.PdfReader(str(path))
        out = []
        for idx, page in enumerate(reader.pages, 1):
            for ln in (page.extract_text() or '').splitlines():
                if ln.strip():
                    out.append((f'p.{idx}', ln.strip()))
        return out, None
    if importlib.util.find_spec('fitz'):
        import fitz
        doc = fitz.open(str(path))
        out = []
        for idx, page in enumerate(doc, 1):
            for ln in page.get_text('text').splitlines():
                if ln.strip():
                    out.append((f'p.{idx}', ln.strip()))
        return out, None
    if importlib.util.find_spec('pdfplumber'):
        import pdfplumber
        out = []
        with pdfplumber.open(str(path)) as pdf:
            for idx, page in enumerate(pdf.pages, 1):
                for ln in (page.extract_text() or '').splitlines():
                    if ln.strip():
                        out.append((f'p.{idx}', ln.strip()))
        return out, None
    if shutil.which('pdftotext'):
        res = subprocess.run(['pdftotext', '-layout', str(path), '-'], capture_output=True, text=True, check=False)
        if res.returncode == 0:
            return [(f'L{i}', ln.strip()) for i, ln in enumerate(res.stdout.splitlines(), 1) if ln.strip()], None
    return [], f'PDF parser unavailable for {path.name}; install pypdf (`pip install pypdf`) or `pdftotext`.'


def summarize_tabular(path, delimiter):
    """Compute column statistics and sample noteworthy rows from CSV/TSV."""
    with open(path, 'r', encoding='utf-8-sig', errors='replace', newline='') as f:
        reader = csv.DictReader(f, delimiter=delimiter)
        cols = reader.fieldnames or []
        num_vals = {c: [] for c in cols}
        cat_counts = {c: {} for c in cols}
        rows = 0
        for row in reader:
            rows += 1
            for c in cols:
                val = (row.get(c) or '').strip()
                if not val:
                    continue
                clean = val.replace(',', '').replace('$', '').replace('₹', '').rstrip('%')
                try:
                    num_vals[c].append(float(clean))
                except ValueError:
                    cat_counts[c][val] = cat_counts[c].get(val, 0) + 1
    metrics = []
    for c in cols:
        vs = num_vals[c]
        if len(vs) >= 2:
            metrics.append({
                'column': c,
                'count': len(vs),
                'min': round(min(vs), 4),
                'max': round(max(vs), 4),
                'mean': round(statistics.mean(vs), 4),
                'sum': round(sum(vs), 4),
            })
        elif cat_counts[c]:
            top = sorted(cat_counts[c].items(), key=lambda kv: (-kv[1], kv[0]))[:3]
            metrics.append({'column': c, 'top_values': [{'value': k, 'count': v} for k, v in top]})
    return {'file': path.name, 'rows': rows, 'columns': cols, 'summary': metrics}


def extract_facts_from_lines(rel, tagged_lines):
    """Score lines containing concrete numeric metrics, years, or factual causal statements."""
    headings, candidates = [], []
    for loc, txt in tagged_lines:
        clean = re.sub(r'\s+', ' ', txt).strip()
        if len(clean) < 12 or clean.startswith(('```', '<!', '{', '}')):
            continue
        if re.match(r'^#{1,4}\s+\S', clean):
            headings.append({'citation': f'{rel}:{loc}', 'heading': clean.lstrip('# ').strip()})
            continue
        nums = NUM_TOKEN.findall(clean)
        has_verb = bool(FACT_VERBS.search(clean))
        score = len(nums) * 3 + (2 if has_verb else 0) + (1 if ':' in clean or '%' in clean else 0)
        if score >= 3 and len(clean) <= 280:
            candidates.append({
                'score': score,
                'citation': f'{rel}:{loc}',
                'fact': clean,
                'numbers': list(dict.fromkeys(n.strip() for n in nums if n.strip()))[:6],
            })
    return headings, candidates


def main():
    ap = argparse.ArgumentParser(description='Extract verified facts & metrics from real local files.')
    ap.add_argument('--input', nargs='+', required=True, help='Input file(s) or folder(s)')
    ap.add_argument('--output', required=True, help='Output JSON brief path (companion .md created alongside)')
    ap.add_argument('--max-facts', type=int, default=40, help='Maximum top-ranked facts to keep')
    args = ap.parse_args()

    files = iter_files(args.input)
    if not files:
        print('Error: no readable input files matched.', file=sys.stderr)
        sys.exit(1)

    all_headings, all_facts, datasets, warnings = [], [], [], []
    scanned = []

    for p in files:
        ext = p.suffix.lower()
        rel = p.name
        try:
            if ext in DATA_EXTS:
                summary = summarize_tabular(p, '\t' if ext == '.tsv' else ',')
                datasets.append(summary)
                scanned.append({'file': rel, 'type': ext.lstrip('.'), 'rows': summary['rows']})
                for m in summary['summary']:
                    if 'mean' in m:
                        all_facts.append({
                            'score': 8,
                            'citation': f'{rel}:col={m["column"]}',
                            'fact': f"{m['column']}: min={m['min']}, max={m['max']}, mean={m['mean']}, total={m['sum']} across {m['count']} records.",
                            'numbers': [str(m['min']), str(m['max']), str(m['mean'])],
                        })
            elif ext == '.docx':
                lines = extract_docx_lines(p)
                h, c = extract_facts_from_lines(rel, [(f'P{i}', ln) for i, ln in enumerate(lines, 1)])
                all_headings.extend(h); all_facts.extend(c)
                scanned.append({'file': rel, 'type': 'docx', 'lines': len(lines)})
            elif ext == '.pdf':
                tagged, warn = extract_pdf_lines(p)
                if warn:
                    warnings.append(warn)
                h, c = extract_facts_from_lines(rel, tagged)
                all_headings.extend(h); all_facts.extend(c)
                scanned.append({'file': rel, 'type': 'pdf', 'lines': len(tagged)})
            elif ext in TEXT_EXTS or p.stat().st_size <= 2_000_000:
                text = p.read_text(encoding='utf-8', errors='replace')
                if '\x00' in text[:1024]:
                    continue
                tagged = [(f'L{i}', ln) for i, ln in enumerate(text.splitlines(), 1)]
                h, c = extract_facts_from_lines(rel, tagged)
                all_headings.extend(h); all_facts.extend(c)
                scanned.append({'file': rel, 'type': ext.lstrip('.') or 'text', 'lines': len(tagged)})
        except Exception as exc:
            warnings.append(f'Failed reading {rel}: {exc}')

    all_facts.sort(key=lambda item: (-item['score'], len(item['fact'])))
    top_facts = all_facts[:max(1, args.max_facts)]

    out_json = pathlib.Path(args.output)
    out_json.parent.mkdir(parents=True, exist_ok=True)
    brief = {
        'sources_scanned': scanned,
        'datasets': datasets,
        'headings': all_headings[:30],
        'top_facts': top_facts,
        'warnings': warnings,
    }
    out_json.write_text(json.dumps(brief, ensure_ascii=False, indent=2), encoding='utf-8')

    out_md = out_json.with_suffix('.md')
    md = ['# Verified Facts Brief', '', f'- Files scanned: {len(scanned)}', '']
    if datasets:
        md.append('## Datasets')
        for ds in datasets:
            md.append(f"- **{ds['file']}**: {ds['rows']} rows, columns: {', '.join(ds['columns'])}")
        md.append('')
    if top_facts:
        md.append('## Ranked Grounded Facts (Cited)')
        for i, item in enumerate(top_facts, 1):
            md.append(f"{i}. [{item['citation']}] {item['fact']}")
        md.append('')
    if warnings:
        md.append('## Warnings')
        for w in warnings:
            md.append(f'- {w}')
    out_md.write_text('\n'.join(md) + '\n', encoding='utf-8')

    print(f'Success! Extracted {len(top_facts)} grounded facts from {len(scanned)} file(s) -> {out_json} and {out_md}')


if __name__ == '__main__':
    main()
