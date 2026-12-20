"""Build compact offline indexes from ECDICT and HanDeDict, using Python 3."""
import csv
import gzip
import json
from pathlib import Path
import re
import sys
from collections import defaultdict

source = Path(sys.argv[1])
target = Path(__file__).resolve().parents[1] / "extension" / "data"
target.mkdir(parents=True, exist_ok=True)


def write(name, entries):
    data = json.dumps(entries, ensure_ascii=False, separators=(",", ":"), sort_keys=True).encode()
    (target / (name + ".json.gz")).write_bytes(gzip.compress(data, compresslevel=7, mtime=0))
    print(name, len(entries))


def english():
    words, forms = {}, {}
    with (source / "ecdict.csv").open(encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            word = row["word"]
            if not re.fullmatch("[a-zA-Z][a-zA-Z'-]{0,47}", word):
                continue
            if not (row["tag"] or int(row["frq"] or 0) or int(row["bnc"] or 0)
                    or row["collins"] or row["definition"] and row["phonetic"]):
                continue
            if word != word.lower() and not (row["tag"] or row["collins"]):
                continue
            senses = []
            for part in row["translation"].replace("\\r", "").split("\\n"):
                part = part.strip()
                if not re.search("[一-鿿]", part) or part.startswith("[") or "人名" in part:
                    continue
                part = re.sub(r"[,;，；]\s*", "、", part)
                part = re.sub(r"^a\. ", "adj. ", part)
                part = re.sub(r"^adv?\. ", "adv. ", part)
                senses.append("、".join(part.split("、")[:5]))
                if len(senses) == 3:
                    break
            if not senses:
                continue
            ipa = row["phonetic"].translate(str.maketrans("ә'g:,.", "əˈɡːˌˌ"))
            words[word.lower()] = ["\n".join(senses), ipa]
            for form in row["exchange"].split("/"):
                label, _, value = form.partition(":")
                if label in ("p", "d", "i", "3", "r", "t", "s") and re.fullmatch("[a-z-]+", value):
                    forms[value] = word.lower()
    for key, lemma in forms.items():
        words.setdefault(key, lemma)
    return words


def german():
    # HanDeDict is Chinese -> German. Keep the strongest direct equivalents
    # only. Weak or ambiguous reverse matches are language hints for the model.
    index = defaultdict(dict)
    contributors = set()
    with (source / "handedict.u8").open(encoding="utf-8-sig") as f:
        for line in f:
            if line.startswith("# Ver "):
                contributors.add(line.split()[3])
            if line.startswith("#") or " /" not in line:
                continue
            zh = line.split(" ", 2)[1]
            if not re.fullmatch("[一-鿿]{1,7}", zh):
                continue
            for sense in line.split("/")[1:-1]:
                gloss = sense.split(";", 1)[0]
                if re.search(r"\b(?:Eig|Fam|Geo|Pers|Satz|Radikal|ZEW)\b", gloss):
                    continue
                names = gloss.split(" (", 1)[0].split(", ")
                for i, word in enumerate(names):
                    if not re.fullmatch("[a-zA-ZäöüÄÖÜßẞ-]{2,52}", word):
                        continue
                    meanings = index[word.lower()]
                    score = (5 if "Bsp.:" in sense else 0) + (2 if len(names) == 1 else 0)
                    score -= i + max(0, len(zh) - 3)
                    meanings[zh] = max(meanings.get(zh, -100), score)
    (target / "HanDeDict-contributors.txt").write_text(
        "HanDeDict contributors (https://handedict.zydeo.net/)\n"
        "CC BY-SA 3.0 https://creativecommons.org/licenses/by-sa/3.0/\n\n"
        + "\n".join(sorted(contributors)) + "\n", encoding="utf-8")
    result = {}
    for word, meanings in index.items():
        ranked = sorted(meanings, key=meanings.get, reverse=True)
        best = ranked[0]
        result[word] = best if meanings[best] >= 2 and (len(ranked) == 1 or
                           meanings[best] - meanings[ranked[1]] >= 3) else ""
    return result


write("en", english())
write("de", german())
