"""Read every test log and decide whether the release is safe. Exit 0 = pass."""
import os, re, sys

logs = sys.argv[1]
problems = []
for name in sorted(os.listdir(logs)):
    text = open(os.path.join(logs, name)).read()
    test = name[:-4]
    m = re.search(r'^exit (\d+)$', text, re.M)
    if not m or m.group(1) != '0':
        problems.append(f'{test}: exited with {m.group(1) if m else "?"} (124 = timed out)')
    if 'errors: none' not in text:
        problems.append(f'{test}: did not report "errors: none"')
    for line in text.splitlines():
        if re.search(r'\bFAIL\b|TimeoutError|identical: false|LOST:', line):
            problems.append(f'{test}: {line.strip()[:200]}')
        for o in re.findall(r'overflow[^|]*', line):
            if re.search(r'[:\s]([1-9]\d*)\b', o.replace('0/0', '')):
                problems.append(f'{test}: page wider than the screen: {o.strip()[:120]}')
        if re.search(r"errors: \[", line):
            problems.append(f'{test}: {line.strip()[:200]}')

print()
if problems:
    print('VERDICT: FAIL - do not release')
    for p in dict.fromkeys(problems):
        print(' -', p)
    sys.exit(1)
print(f'VERDICT: PASS ({len(os.listdir(logs))} test runs, no errors)')
