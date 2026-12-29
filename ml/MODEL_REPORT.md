# Hurghada Go — Custom From-Scratch AI/ML Technical Report

> Generated automatically by `npm run ml:train` on `2026-12-29T04:11:13.335Z`  
> **Architecture:** 100% From-Scratch Custom ML (Zero pretrained LLM/transformer weights) — Pure ESM Training + < 5ms In-Browser Inference

---

## Executive Summary

| Model | Algorithm (From Scratch) | Primary Held-Out Metric | Score |
| :--- | :--- | :--- | :---: |
| **Model 1A** — Sentiment | Softmax Logistic Regression (L2, Negation-Aware TF-IDF) | Test Accuracy / Macro F1 | **94.5% / 95.2%** |
| **Model 1B** — 10-Vibe NLP | 10× One-vs-Rest Logistic Regression (Val-Tuned Thresholds) | Test Micro F1 / Macro F1 | **86.3% / 83.7%** |
| **Model 1C** — Intent & Exclusions | 10-Class Softmax Intent + Multi-Label Exclusion OvR (Egyptian/MSA/EN/Arabizi) | Test Intent Acc / Excl Micro F1 | **82.7% / 96.2%** |
| **Model 2A** — Vibe Clustering | K-Means++ (k=6, 30 restarts) | Silhouette Score | **0.1801** |
| **Model 2B** — Place Ranker | Pairwise RankNet Linear SGD (39520 pairs) | Test Precision@5 / NDCG@5 / MRR | **96.5% / 97.9% / 100.0%** |
| **Model 3** — Fair Price | 5-Fold CV Winner: `ridge_gbdt_ensemble` | 5-Fold CV $R^2_{\log}$ / MAPE | **0.8875 / 31.08%** |

---

## Model 1 — Bilingual Sentiment & Multi-Label Vibe Classifier (NLP)

- **Dataset Split (Zero Leakage):** Train = `1431`, Val = `305`, Held-Out Test = `311` (TF-IDF vocabulary `2200` features fitted strictly on Train).
- **Arabic/Egyptian Preprocessing:** Alef/Teh-Marbuta/Alef-Maksura normalization, elongation collapsing, negation-scope tagging (`مش هادي -> NEG_هادي`), `ال`-prefix stemming, word bigrams, and boundary character 3-grams.
- **Sentiment Held-Out Test Accuracy:** **94.53%** | **Macro F1:** **95.24%**

### Sentiment 3×3 Confusion Matrix (Held-Out Test)

| Actual \ Predicted | Negative | Neutral | Positive |
| :--- | :---: | :---: | :---: |
| **Negative** | **84** | 0 | 5 |
| **Neutral** | 0 | **52** | 0 |
| **Positive** | 12 | 0 | **158** |

### 10-Vibe Multi-Label Classification (Held-Out Test)

- **Micro F1:** **86.26%** | **Macro F1:** **83.65%** | **Hamming Accuracy:** **96.98%**

| Vibe ID | Precision | Recall | F1 Score | Tuned Threshold | Support |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `quiet` | 0.9394 | 0.8378 | **0.8857** | 0.63 | 37 |
| `romantic` | 0.6667 | 0.75 | **0.7059** | 0.6 | 16 |
| `family` | 1 | 0.9167 | **0.9565** | 0.45 | 48 |
| `party` | 0.9091 | 0.8 | **0.8511** | 0.3 | 25 |
| `luxury` | 0.6667 | 0.75 | **0.7059** | 0.48 | 16 |
| `budget` | 0.8421 | 0.8205 | **0.8312** | 0.3 | 39 |
| `beachfront` | 0.8788 | 0.8788 | **0.8788** | 0.36 | 66 |
| `adventure` | 0.9756 | 0.8163 | **0.8889** | 0.33 | 49 |
| `seafood` | 0.8462 | 0.7333 | **0.7857** | 0.3 | 15 |
| `instagrammable` | 1 | 0.7778 | **0.875** | 0.45 | 45 |

---

## Model 2 — Place Recommender, Vibe Clustering & Learned Ranker

### Unsupervised K-Means++ Vibe Personas (k = 6)

- **Inertia (SSE):** `25.0719` | **Silhouette Score:** `0.1801`

| Cluster | Persona Name | Places | Avg Price | Top Vibes |
| :--- | :--- | :---: | :---: | :--- |
| Cluster 0 | Red Sea Adventures & Excursions / مغامرات الغوص والرحلات والسفاري | 16 | 2694 EGP | adventure, instagrammable, beachfront |
| Cluster 1 | Family Beach Stays & Chalets / إقامات وشاليهات عائلية شاطئية | 20 | 2734 EGP | beachfront, family, quiet |
| Cluster 2 | Casual & Budget-Friendly Dining / مطاعم وكافيهات اقتصادية وعائلية | 8 | 356 EGP | budget, family, beachfront |
| Cluster 3 | Marina Dining & Nightlife / مطاعم ولاونجات المارينا والسهرات | 9 | 856 EGP | instagrammable, beachfront, party |
| Cluster 4 | Luxury Coastal Retreats / منتجعات وشاليهات الفخامة والهدوء | 11 | 4997 EGP | luxury, romantic, quiet |
| Cluster 5 | Red Sea Beaches & Day Clubs / شواطئ ونوادي البحر الأحمر | 11 | 200 EGP | beachfront, budget, family |

### Learned Pairwise RankNet Ranker vs Rating Baseline (30 Held-Out Queries)

| Metric | Rating-Only Baseline | Learned RankNet Ranker | Lift |
| :--- | :---: | :---: | :---: |
| **Precision@5** | 5.3% | **96.5%** | +91.2% |
| **NDCG@5** | 3.7% | **97.9%** | +94.2% |
| **MRR** | 13.8% | **100.0%** | +86.2% |

**Learned Feature Weights:** `{"categoryMatch":0.3038,"budgetFit":0.1758,"vibeOverlap":0.1987,"textCosine":0.0431,"areaMatch":0.0671,"ratingNorm":0.0555,"valueNorm":0.0201,"exclusionCompliance":0.1358}`

---

## Model 3 — Fair Price & Value-for-Money Estimator (5-Fold Cross-Validation)

| Regressor (From Scratch) | 5-Fold CV $R^2_{\log}$ | 5-Fold CV $R^2_{\text{EGP}}$ | MAE (EGP) | Median AE | MAPE (%) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| ridge | **0.8854** | 0.6094 | 720 EGP | 317 EGP | 31.89% |
| random_forest | **0.7686** | 0.4718 | 932 EGP | 446 EGP | 48.3% |
| gbdt | **0.8578** | 0.5987 | 770 EGP | 327 EGP | 34.69% |
| ridge_gbdt_ensemble **(Selected)** | **0.8875** | 0.665 | 690 EGP | 207 EGP | 31.08% |

### Top Price-Driving Features (Permutation Importance)

| Feature | Permutation $R^2$ Drop | Ridge Log-Weight |
| :--- | :---: | :---: |
| `cat:beaches` | 0.4007 | -1.5023 |
| `cat:restaurants` | 0.2474 | -0.8999 |
| `cat:hotels` | 0.1411 | 1.0895 |
| `cat:chalets` | 0.1076 | 0.8728 |
| `signal:private_charter_multiday` | 0.0346 | 0.7692 |
| `area:Luxor_Cairo` | 0.0204 | 0.4966 |
| `vibe:luxury` | 0.0198 | 0.2382 |
| `vibe:budget` | 0.0196 | -0.3157 |

### Fair Price Distribution Across All 75 Hurghada Venues

- **Great Value (`great_value`):** 13 places
- **Fair Price (`fair_price`):** 52 places
- **Premium / Above Average (`premium`):** 10 places

---

## Academic Rubric Alignment (Separate Arabic & English 4-Model Benchmark)

See the full submission-ready academic report in [`ml/ACADEMIC_SENTIMENT_REPORT.md`](./ACADEMIC_SENTIMENT_REPORT.md) and the two Google Colab notebooks in `ml/colab/` (`Arabic_Sentiment.ipynb` & `English_Sentiment.ipynb`).
