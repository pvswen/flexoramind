from pathlib import Path

path = Path(__file__).resolve().parents[1] / 'src' / 'pages' / 'Calendario' / 'index.tsx'
with open(path, 'r', encoding='utf-8-sig') as f:
    text = f.read()

# Each Latin extended char was double-encoded: its UTF-8 bytes were re-interpreted
# as Latin-1 codepoints then re-saved as UTF-8, producing mojibake.
# Each pair \u00cX \u00yy corresponds to the original UTF-8 byte sequence 0xCX 0xyy.
replacements = [
    ('\u00c3\u00a1', '\u00e1'),  # a acute (a)
    ('\u00c3\u00a3', '\u00e3'),  # a tilde (a)
    ('\u00c3\u00a7', '\u00e7'),  # c cedilla (c)
    ('\u00c3\u00a9', '\u00e9'),  # e acute (e)
    ('\u00c3\u00ad', '\u00ed'),  # i acute (i)
    ('\u00c3\u00b3', '\u00f3'),  # o acute (o)
    ('\u00c3\u00b5', '\u00f5'),  # o tilde (o)
    ('\u00c3\u00ba', '\u00fa'),  # u acute (u)
    ('\u00c3\u00b4', '\u00f4'),  # o circumflex (o)
    ('\u00c3\u00aa', '\u00ea'),  # e circumflex (e)
    ('\u00c3\u00a0', '\u00e0'),  # a grave (a)
    ('\u00c3\u0089', '\u00c9'),  # E acute (E)
    ('\u00c3\u0080', '\u00c0'),  # A grave (A)
    ('\u00c2\u00b7', '\u00b7'),  # middle dot
    ('\u00e2\u009c\u0093', '\u2713'),  # check mark
    ('\u00e2\u009c\u00a6', '\u2726'),  # star
    ('\u00e2\u0080\u0094', '\u2014'),  # em dash
    ('\u00e2\u0080\u0093', '\u2013'),  # en dash
    ('\u00e2\u0080\u009c', '\u201c'),  # left double quote
    ('\u00e2\u0080\u009d', '\u201d'),  # right double quote
    ('\u00e2\u0080\u0099', '\u2019'),  # right single quote
    ('\u00e2\u0094\u0080', '\u2500'),  # box drawing horizontal
]

count = 0
for bad, good in replacements:
    n = text.count(bad)
    if n:
        count += n
        text = text.replace(bad, good)

with open(path, 'w', encoding='utf-8') as f:
    f.write(text)

print(f'Done. Fixed {count} mojibake sequences.')
