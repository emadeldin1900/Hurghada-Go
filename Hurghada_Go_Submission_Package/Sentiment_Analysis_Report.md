# Hurghada Go — Bilingual Sentiment Analysis & Machine Learning Report

**Project:** Hurghada Go Tourism Platform  
**Prepared by:** Hurghada Go Engineering Team  
**Scope:** Separate Arabic and English binary sentiment classifiers (`scikit-learn` on Google Colab + from-scratch Node.js ESM verification), cleaned multi-table tourism datasets, error analysis, and production modeling metrics.

---

## 1. Submission Inventory

| Deliverable | Filename | Description |
| :--- | :--- | :--- |
| **Technical Presentation** | `Hurghada_Go_ML_Presentation.pptx` | 16-slide English presentation with native charts, architecture diagrams, and code walkthroughs |
| **Master Cleaned Workbook** | `Hurghada_Go_Master_Dataset.xlsx` | 7 cleaned English sheets with live Excel formulas & auditable `Data_Cleaning_Log` |
| **Arabic Colab Notebook** | `Arabic_Sentiment.ipynb` | Self-contained `scikit-learn` notebook (`Cells 1-9`), exports `sentiment_ar.joblib` |
| **English Colab Notebook** | `English_Sentiment.ipynb` | Self-contained `scikit-learn` notebook (`Cells 1-9`), exports `sentiment_en.joblib` |
| **Arabic Trained Model** | `sentiment_ar.joblib` | Serialized `LinearSVC` + TF-IDF pipeline trained on Google Colab (`250.7 KB`) |
| **English Trained Model** | `sentiment_en.joblib` | Serialized `LinearSVC` + TF-IDF pipeline trained on Google Colab (`208.9 KB`) |
| **Binary Sentiment CSVs** | `hurghada_reviews_ar.csv`, `hurghada_reviews_en.csv` | Leak-free organic binary datasets (`342` Arabic / `296` English, `0 = Negative`, `1 = Positive`) |
| **Full Domain CSVs** | `places_dataset.csv`, `reviews_dataset.csv`, `queries_intent_dataset.csv` | Curated venues & prices (`75`), full reviews (`2,047`), and user queries (`633`) |

---

## 2. Dataset Construction, Cleaning & Split Hygiene

### 2.1 Domain Dataset Rationale
Standard sample corpora such as `IMDb` (English movie reviews) and `AJGT` (general Arabic tweets) do not cover Red Sea hospitality venues. In accordance with the project guidelines permitting domain-specific binary sentiment data mapped to `0 = Negative` and `1 = Positive` (with `Neutral` reviews strictly excluded), all primary experiments use curated, zero-PII Hurghada tourism reviews. Both Colab notebooks also preserve a single-line `DATASET_MODE = "pdf_benchmark"` option to run the identical pipeline on `komari6/ajgt_twitter_ar` or `stanfordnlp/imdb` if needed.

### 2.2 Cleaning Pipeline (`clean_text` & Tabular Hygiene)
1. **Text Normalization:** Removed URLs, HTML tags, invisible/control characters, and redundant whitespace.
2. **Negation Preservation:** Retained Arabic and English negation words (`not`, `never`, `no`, `without`, `مش`, `لا`, `غير`, `مفيش`, `بدون`) so word bigrams capture negated sentiment.
3. **Neutral Exclusion & Strict Deduplication:** Excluded all neutral reviews from binary datasets, dropped conflicting labels on identical cleaned texts, and deduplicated exact strings before splitting.
4. **Zero Template Leakage:** Binary Colab corpora consist strictly of unique organic reviews (including mixed-opinion contrast clauses, Egyptian dialect phrasing, and ironic complaints) with zero template cloning.

### 2.3 Verified Disjoint Stratified Splits (64% Train / 16% Validation / 20% Test)

| Language | Clean Binary Rows | Negative (`0`) | Positive (`1`) | Train (64%) | Validation (16%) | Held-Out Test (20%) | Disjoint Assert |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Arabic** | **342** | 151 | 191 | 218 | 55 | 69 | **Passed (Zero Overlap)** |
| **English** | **296** | 134 | 162 | 188 | 48 | 60 | **Passed (Zero Overlap)** |

---

## 3. Experimental Protocol & Four Classical Classifiers

Arabic and English pipelines were trained completely independently using identical word TF-IDF features (`ngram_range=(1, 2)`, `max_features=20000`) fitted **strictly inside `train`** during model comparison:

1. **DummyClassifier (`most_frequent`):** Majority-class baseline; all real models must outperform its Validation Macro F1.
2. **Multinomial Naive Bayes (`MultinomialNB`):** Generative probabilistic classifier with Laplace smoothing.
3. **Logistic Regression (`LogisticRegression`):** L2-regularized linear discriminative classifier.
4. **Linear SVM (`LinearSVC`):** Maximum-margin hyperplane classifier well-suited for sparse high-dimensional text vectors.

---

## 4. Live Google Colab Results (`scikit-learn`)

### 4.1 Validation Results Table (Model Selection — Never Touches Test)

| Model (`scikit-learn`) | Arabic Acc. | Arabic F1 | English Acc. | English F1 |
| :--- | :---: | :---: | :---: | :---: |
| **Dummy** | 56.36% | 36.05% | 54.17% | 35.14% |
| **Naive Bayes** | 78.18% | 75.88% | 66.67% | 62.50% |
| **Logistic Regression** | 72.73% | 67.53% | 62.50% | 56.36% |
| **Linear SVM (Selected)** | **81.82%** | **81.06%** | **72.92%** | **71.93%** |

### 4.2 Optional Improvement Experiment: `word (1, 2)` vs `char_wb (3, 5)` (Fixed Validation Split)

Evaluating character n-grams within word boundaries (`analyzer="char_wb", ngram_range=(3, 5)`) on the exact same Validation split improved `LinearSVC` performance on **both** languages:

| Language | Classifier | `word (1, 2)` Val Acc | `word (1, 2)` Val Macro F1 | `char_wb (3, 5)` Val Acc | `char_wb (3, 5)` Val Macro F1 | Macro F1 Gain |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Arabic** | Linear SVM | 81.82% | 81.06% | **83.64%** | **83.28%** | **+2.22%** |
| **English** | Linear SVM | 72.92% | 71.93% | **77.08%** | **76.83%** | **+4.90%** |

### 4.3 Final Held-Out Test Evaluation (Refit on `development = train + val`)

After freezing `Linear SVM` based strictly on Validation Macro F1, each winning pipeline was cloned, refitted on `development = train + val`, and evaluated once on the untouched Test split:

| Language | Final Selected Model | Development Rows | Held-Out Test Size | Correct / Total | Final Test Accuracy | Exported Artifact |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Arabic** | **Linear SVM (`LinearSVC`)** | 273 | 69 | 50 / 69 | **72.46%** | `sentiment_ar.joblib` (`250.7 KB`) |
| **English** | **Linear SVM (`LinearSVC`)** | 236 | 60 | 50 / 60 | **83.33%** | `sentiment_en.joblib` (`208.9 KB`) |

> **Methodological Note:** Differences between Arabic and English scores reflect variations in sample size, Egyptian dialect morphological variety, and review phrasing across the two independent corpora. They must not be interpreted as one language being inherently easier than the other.

---

## 5. Qualitative Error Analysis & Practical Limitations

Inspecting real misclassified held-out test examples from Colab Cell 7 identified four recurring patterns:

| Pattern | Real Held-Out Test Example | True Label | Predicted | Analysis |
| :--- | :--- | :---: | :---: | :--- |
| **Sarcasm / Irony** | *"Bravo to management for pairing a million-dollar sea view with the slowest kitchen in Egypt."* | Negative (`0`) | Positive (`1`) | Positive lexical cues (`Bravo`, `million-dollar`) outweigh pragmatic irony |
| **Mixed Contrast** | *"Turquoise water is genuinely stunning, just absurd to pay premium entry for cracked plastic loungers."* | Negative (`0`) | Positive (`1`) | Positive opening clause offsets the decisive complaint in the second half |
| **Arabic Negation** | *"المكان مش غالي خالص زي ما كنت فاكر، الفطار متنوع والقهوة مظبوطة والمعاملة حلوة."* | Positive (`1`) | Negative (`0`) | Word `(1, 2)` without explicit negation tagging lets `"غالي"` pull score negative |
| **English Negation** | *"Peaceful shaded courtyard off the promenade where you can sip iced latte without noisy street crowds."* | Positive (`1`) | Negative (`0`) | Strong negative weights on `noisy` and `crowds` override `without` |
| **Colloquial / Rare Vocabulary** | *"ريحة الزيت المحروق مالية الصالة وهدومنا كلها لزقت فيها ريحة القلي."* | Negative (`0`) | Positive (`1`) | Descriptive slang phrases appear sparsely in smaller training partitions |

### Key Practical Limitations
1. **Pragmatic Sarcasm:** Linear bag-of-n-grams classifiers cannot reliably invert sarcastic praise without broader contextual reasoning.
2. **Contrast Resolution:** Mixed reviews containing both strong praise and a deal-breaker complaint pull hyperplane margins in opposing directions.
3. **Domain Shift:** Models are tuned for Hurghada tourism hospitality and require domain retraining before deployment in unrelated sectors.

### How Error Analysis Improved the Production Engine
Directly motivated by the negation and subword errors above, the production Hurghada Go preprocessor (`textPreprocess.js`) introduces coordination-aware negation tagging (`NEG_`, `EXCL_TARGET_`) and boundary character 3-grams (`C3:`, `N3:`). Evaluated on the full 2,047-review bilingual corpus (exact pruned client weights), production 3-class Sentiment achieved **94.53% Test Accuracy / 95.24% Macro F1**, alongside **86.26% Micro F1** on 10-vibe multi-label tagging, **96.15% Micro F1** on exclusion detection, **96.5% Precision@5 / 97.9% NDCG@5 / 100% MRR** on Pairwise RankNet ranking, and **5-Fold CV R² (log) = 0.8875** (`MAE = 690 EGP`) on fair-price regression.

---

## 6. Pre-Submission Verification Checklist

- [x] Two completely separate models trained independently for Arabic and English.
- [x] Both Google Colab notebooks executed cleanly from Cell 1 to Cell 9 with zero errors.
- [x] Both trained pipelines saved and verified (`sentiment_ar.joblib`, `sentiment_en.joblib`).
- [x] Binary labels strictly enforced (`0 = Negative`, `1 = Positive`; neutral reviews excluded).
- [x] Zero overlap across Train, Validation, and Test splits verified programmatically.
- [x] TF-IDF fitted strictly on Train during 4-model comparison; refit on `train + val` only after model selection.
- [x] Winning models selected strictly by Validation Macro F1 and beat `DummyClassifier` decisively.
- [x] Real held-out Error Analysis and practical limitations documented honestly.
