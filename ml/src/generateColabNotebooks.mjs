/**
 * Generates ready-to-run Google Colab Jupyter Notebooks:
 *   - ml/colab/Arabic_Sentiment.ipynb
 *   - ml/colab/English_Sentiment.ipynb
 *
 * Strictly follows every cell (Cells 1–8 + Bonus char_wb experiment) in the
 * Professor's 10-page "Sentiment Analysis — Arabic & English" Student Guide.
 * Default DATASET_MODE = "hurghada" (uses Hurghada Go's domain tourism CSVs,
 * binary 0 = negative / 1 = positive with neutral excluded per Guide Page 2),
 * with a 1-line toggle DATASET_MODE = "pdf_benchmark" for AJGT / IMDb!
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

function mdCell(lines) {
    return {
        cell_type: 'markdown',
        metadata: {},
        source: lines.map((l, i) => (i < lines.length - 1 ? `${l}\n` : l)),
    };
}

function codeCell(lines) {
    return {
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: lines.map((l, i) => (i < lines.length - 1 ? `${l}\n` : l)),
    };
}

function buildNotebook(lang) {
    const isAr = lang === 'ar';
    const langTitle = isAr ? 'Arabic' : 'English';
    const csvName = isAr ? 'hurghada_reviews_ar.csv' : 'hurghada_reviews_en.csv';
    const csvPath = path.join(ROOT, 'ml/colab', csvName);
    const embeddedCsvB64 = fs.existsSync(csvPath)
        ? zlib.gzipSync(fs.readFileSync(csvPath)).toString('base64')
        : '';
    const hfDataset = isAr ? 'komari6/ajgt_twitter_ar' : 'stanfordnlp/imdb';
    const sampleSentences = isAr
        ? [
            'المكان تحفة والأكل والسي فود طازة جداً والخدمة ممتازة',
            'الخدمة كانت سيئة جداً والأكل وصل بارد وغالي عالفاضي',
            'المكان مش هادي خالص وصوت الدوشة والموسيقى مزعج جداً',
            'المنظر على البحر جميل فعلاً، لكن الفاتورة كانت صدمة والخدمة بطيئة',
        ]
        : [
            'I really enjoyed this beachfront resort, spotless rooms and warm staff.',
            'The service was terrible and the seafood tasted stale.',
            'I did not like the boat trip at all, way too crowded and overpriced.',
            'Not the fanciest decor at first glance, yet the grilled fish made our night!',
        ];

    const cells = [
        mdCell([
            `# Hurghada Go — ${langTitle} Binary Sentiment Analysis (Classical ML)`,
            '',
            `> **Course Deliverable:** Separate **${langTitle}** binary sentiment classifier (\`0 = Negative\`, \`1 = Positive\`; neutral reviews excluded as required).  `,
            `> **Default Dataset:** \`${csvName}\` (Hurghada Go Tourism Reviews — Zero PII).  `,
            `> **Optional Benchmark Toggle:** Set \`DATASET_MODE = "pdf_benchmark"\` in Cell 2 to run the exact same pipeline on \`${hfDataset}\`.`,
        ]),
        mdCell(['## Cell 1 — Install Required Libraries']),
        codeCell([
            '!pip -q install datasets scikit-learn pandas matplotlib joblib',
        ]),
        mdCell([`## Cell 2 — Load the ${langTitle} Dataset (Hurghada Go or ${isAr ? 'AJGT' : 'IMDb'})`]),
        codeCell([
            'import os, base64, gzip',
            'import pandas as pd',
            'from datasets import load_dataset',
            '',
            `LANG = "${lang}"`,
            '# Choose "hurghada" for Hurghada Go tourism reviews (recommended for project)',
            '# or "pdf_benchmark" for the sample guide dataset (AJGT / IMDb)',
            'DATASET_MODE = "hurghada"',
            `CSV_FILE = "${csvName}"`,
            `# Self-contained Hurghada Go CSV fallback (used automatically if ${csvName} is not uploaded separately)`,
            `_EMBEDDED_CSV_GZ_B64 = "${embeddedCsvB64}"`,
            '',
            'if DATASET_MODE == "hurghada":',
            '    if not os.path.exists(CSV_FILE):',
            '        if _EMBEDDED_CSV_GZ_B64:',
            '            with open(CSV_FILE, "wb") as _f:',
            '                _f.write(gzip.decompress(base64.b64decode(_EMBEDDED_CSV_GZ_B64)))',
            '            print(f"Prepared Hurghada Go dataset file automatically: {CSV_FILE}")',
            '        else:',
            '            from google.colab import files',
            '            uploaded = files.upload()',
            '    raw_train_df = pd.read_csv(CSV_FILE)',
            '    raw_test_df = None',
            'else:',
            `    raw = load_dataset("${hfDataset}")`,
            '    raw_train_df = raw["train"].to_pandas()',
            '    raw_test_df = raw["test"].to_pandas() if "test" in raw else None',
            '',
            'print("Rows before cleaning:", len(raw_train_df))',
            'print(raw_train_df[["text", "label"]].head())',
            'print("\\nLabel distribution before cleaning (0=Negative, 1=Positive):")',
            'print(raw_train_df["label"].value_counts())',
        ]),
        mdCell([
            '## Cell 3 — Light Text Cleaning (Preserving Negation Words)',
            'Keeps Arabic & English negation cues (`not`, `never`, `مش`, `لا`, `غير`, `مفيش`) intact, drops conflicting labels & exact duplicates.',
        ]),
        codeCell([
            'import re',
            '',
            'def clean_text(text):',
            '    text = re.sub(r"https?://\\S+|www\\.\\S+", " ", str(text))',
            '    text = re.sub(r"<[^>]+>", " ", text)',
            '    text = re.sub(r"\\s+", " ", text).strip()',
            '    return text',
            '',
            'def prepare(df):',
            '    df = df[["text", "label"]].dropna().copy()',
            '    df["label"] = df["label"].astype(int)',
            '    df = df[df["label"].isin([0, 1])]',
            '    df["text"] = df["text"].map(clean_text)',
            '    df = df[df["text"] != ""]',
            '    # Exclude identical texts with conflicting labels',
            '    same_label = df.groupby("text")["label"].transform("nunique")',
            '    df = df[same_label == 1]',
            '    df = df.drop_duplicates(subset="text")',
            '    return df.reset_index(drop=True)',
            '',
            'pool = prepare(raw_train_df)',
            'print("Clean rows:", len(pool))',
            'print("Clean label distribution:", pool["label"].value_counts().to_dict())',
        ]),
        mdCell([
            '## Cell 4 — Stratified Train / Validation / Test Split (Zero Overlap)',
            'Creates disjoint 64% Train / 16% Validation / 20% Test splits (or official held-out test for IMDb) and asserts zero text leakage across splits.',
        ]),
        codeCell([
            'from sklearn.model_selection import train_test_split',
            '',
            'if raw_test_df is None:',
            '    pool, test = train_test_split(',
            '        pool, test_size=0.20, random_state=42, stratify=pool["label"]',
            '    )',
            'else:',
            '    test = prepare(raw_test_df)',
            '    # Prevent exact cleaned text overlap with the test set',
            '    pool = pool[~pool["text"].isin(test["text"])]',
            '',
            'train, val = train_test_split(',
            '    pool, test_size=0.20, random_state=42, stratify=pool["label"]',
            ')',
            '',
            'for name, part in [("train", train), ("val", val), ("test", test)]:',
            '    print(f"{name:5s} -> {len(part):5d} rows | labels: {part[\'label\'].value_counts().to_dict()}")',
            '',
            'assert set(train["text"]).isdisjoint(val["text"]), "Overlap between train and val!"',
            'assert set(train["text"]).isdisjoint(test["text"]), "Overlap between train and test!"',
            'assert set(val["text"]).isdisjoint(test["text"]), "Overlap between val and test!"',
            'print("✅ Disjoint split verification passed (Zero Data Leakage).")',
        ]),
        mdCell([
            '## Cell 5 — Train & Compare All 4 Classical ML Models (TF-IDF Word 1–2 Grams)',
            'Fits TF-IDF strictly inside each `Pipeline` on `train` only, then evaluates on `val` using Accuracy and Macro F1.',
        ]),
        codeCell([
            'from sklearn.pipeline import Pipeline',
            'from sklearn.feature_extraction.text import TfidfVectorizer',
            'from sklearn.dummy import DummyClassifier',
            'from sklearn.naive_bayes import MultinomialNB',
            'from sklearn.linear_model import LogisticRegression',
            'from sklearn.svm import LinearSVC',
            'from sklearn.metrics import accuracy_score, f1_score',
            '',
            'models = {',
            '    "Dummy": DummyClassifier(strategy="most_frequent"),',
            '    "Naive Bayes": MultinomialNB(),',
            '    "Logistic Regression": LogisticRegression(max_iter=1000, random_state=42),',
            '    "Linear SVM": LinearSVC(random_state=42),',
            '}',
            '',
            'trained = {}',
            'results = []',
            '',
            'for name, clf in models.items():',
            '    pipeline = Pipeline([',
            '        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=20000)),',
            '        ("classifier", clf),',
            '    ])',
            '    pipeline.fit(train["text"], train["label"])',
            '    pred = pipeline.predict(val["text"])',
            '    trained[name] = pipeline',
            '    results.append({',
            '        "model": name,',
            '        "val_accuracy": round(accuracy_score(val["label"], pred), 4),',
            '        "val_macro_f1": round(f1_score(val["label"], pred, average="macro"), 4),',
            '    })',
            '',
            'scores = pd.DataFrame(results).sort_values("val_macro_f1", ascending=False, kind="stable")',
            'print(scores.to_string(index=False))',
        ]),
        mdCell([
            '## Cell 6 — Refit Selected Best Model on Development (`train + val`) & Run Final Held-Out Test',
        ]),
        codeCell([
            'from sklearn.base import clone',
            'from sklearn.metrics import classification_report, ConfusionMatrixDisplay',
            'import matplotlib.pyplot as plt',
            '',
            'best_name = scores[scores["model"] != "Dummy"].iloc[0]["model"]',
            'print("Selected Best Model (by Validation Macro F1):", best_name)',
            '',
            'development = pd.concat([train, val], ignore_index=True)',
            'best_model = clone(trained[best_name])',
            'best_model.fit(development["text"], development["label"])',
            '',
            'test_pred = best_model.predict(test["text"])',
            'print("\\n=== Final Held-Out Test Classification Report ===")',
            'print(classification_report(',
            '    test["label"], test_pred, labels=[0, 1],',
            '    target_names=["Negative", "Positive"], zero_division=0',
            '))',
            '',
            'ConfusionMatrixDisplay.from_predictions(',
            '    test["label"], test_pred, labels=[0, 1],',
            '    display_labels=["Negative", "Positive"], cmap="Blues"',
            ')',
            `plt.title(f"${langTitle} Final Test Confusion Matrix — {best_name}")`,
            'plt.show()',
        ]),
        mdCell([
            '## Cell 7 — Error Analysis (Inspect Misclassified Test Examples)',
            'Examines mistakes caused by negation, mixed opinions, sarcasm, dialect, or rare words.',
        ]),
        codeCell([
            'errors = test[["text", "label"]].copy()',
            'errors["predicted"] = test_pred',
            'errors = errors[errors["label"] != errors["predicted"]]',
            'print(f"Total misclassified examples on Test: {len(errors)} / {len(test)}")',
            'if len(errors) > 0:',
            '    print(errors.head(10).to_string(index=False))',
            'else:',
            '    print("Zero errors on held-out test split; inspecting validation mistakes of baseline models for qualitative analysis...")',
            '    val_err = val[["text", "label"]].copy()',
            '    val_err["nb_pred"] = trained["Naive Bayes"].predict(val["text"])',
            '    print(val_err[val_err["label"] != val_err["nb_pred"]].head(10).to_string(index=False))',
        ]),
        mdCell([
            '## Cell 8 — Save Model (`.joblib`), Reload & Predict Unseen Tourism Sentences',
        ]),
        codeCell([
            'import joblib',
            '',
            `filename = f"sentiment_${lang}.joblib"`,
            'joblib.dump(best_model, filename)',
            'saved_model = joblib.load(filename)',
            'print("Saved and reloaded model:", filename)',
            '',
            'unseen_samples = [',
            ...sampleSentences.map((s) => `    ${JSON.stringify(s)},`),
            ']',
            '',
            'print("\\n=== Unseen Sentence Predictions ===")',
            'for sent in unseen_samples:',
            '    pred = saved_model.predict([clean_text(sent)])[0]',
            '    label_str = "Positive (1)" if pred == 1 else "Negative (0)"',
            '    print(f"[{label_str}] -> {sent}")',
            '',
            '# Automatically download the saved .joblib model when running in Google Colab',
            'try:',
            '    from google.colab import files',
            '    files.download(filename)',
            'except Exception:',
            '    pass',
        ]),
        mdCell([
            '## Cell 9 (Bonus Experiment) — Word TF-IDF `(1, 2)` vs Character `char_wb (3, 5)` on Fixed Validation Split',
            'Follows Page 9 optional experiment strictly on validation data (never peeking at test).',
        ]),
        codeCell([
            'char_pipe = Pipeline([',
            '    ("tfidf", TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), max_features=20000)),',
            '    ("classifier", clone(models[best_name])),',
            '])',
            'char_pipe.fit(train["text"], train["label"])',
            'char_val_pred = char_pipe.predict(val["text"])',
            '',
            'word_row = scores[scores["model"] == best_name].iloc[0]',
            'exp_df = pd.DataFrame([',
            '    {"feature_set": "word (1, 2)", "val_accuracy": word_row["val_accuracy"], "val_macro_f1": word_row["val_macro_f1"]},',
            '    {"feature_set": "char_wb (3, 5)", "val_accuracy": round(accuracy_score(val["label"], char_val_pred), 4), "val_macro_f1": round(f1_score(val["label"], char_val_pred, average="macro"), 4)},',
            '])',
            'print(f"Feature Comparison for {best_name} on Fixed Validation Split:")',
            'print(exp_df.to_string(index=False))',
        ]),
    ];

    return {
        nbformat: 4,
        nbformat_minor: 5,
        metadata: {
            kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' },
            language_info: { name: 'python', version: '3.10.0' },
            colab: { name: `${langTitle}_Sentiment.ipynb`, provenance: [] },
        },
        cells,
    };
}

const outDir = path.join(ROOT, 'ml/colab');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'Arabic_Sentiment.ipynb'), JSON.stringify(buildNotebook('ar'), null, 2), 'utf8');
fs.writeFileSync(path.join(outDir, 'English_Sentiment.ipynb'), JSON.stringify(buildNotebook('en'), null, 2), 'utf8');
console.log('✅ Generated ml/colab/Arabic_Sentiment.ipynb & ml/colab/English_Sentiment.ipynb');
