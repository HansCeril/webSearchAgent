#!/usr/bin/env python3
"""Seed the Qdrant collection with example medical articles."""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv()

from src.models.article import ArticleCreate
from src.services.article_service import create_and_index_article

SAMPLE_ARTICLES = [
    ArticleCreate(
        title="Iron Deficiency Anemia: Diagnosis and Management",
        content="""
Iron deficiency anemia (IDA) is the most common nutritional deficiency worldwide, affecting approximately
2 billion people. It results from inadequate iron stores to support normal erythropoiesis.

Diagnostic criteria include:
- Hemoglobin below normal reference range for age and sex (men <13 g/dL, women <12 g/dL)
- Low serum ferritin (<12 µg/L is diagnostic; <30 µg/L suggests iron depletion)
- Elevated transferrin saturation <20%
- Elevated TIBC (total iron binding capacity) >360 µg/dL
- Microcytic hypochromic red blood cells (MCV <80 fL, MCH <27 pg)

The peripheral blood smear shows microcytic, hypochromic red cells with anisocytosis and poikilocytosis.
Reticulocyte count is typically low, reflecting decreased erythropoiesis.

Treatment depends on severity and etiology:
1. Oral iron supplementation: ferrous sulfate 325mg three times daily for 3-6 months
2. IV iron for malabsorption, intolerance, or severe anemia
3. Identify and treat the underlying cause (GI bleeding, menorrhagia, malnutrition)

Response to iron therapy should be monitored: reticulocytosis occurs within 7-10 days,
hemoglobin rises 1-2 g/dL per month. Continue treatment for 3 months after normalization
to replenish iron stores.
        """,
        authors=["Camaschella C"],
        journal="New England Journal of Medicine",
        year=2019,
        doi="10.1056/NEJMra1809190",
        category="hematology",
    ),
    ArticleCreate(
        title="Hepatocellular Injury: Interpretation of Liver Function Tests",
        content="""
Liver function tests (LFTs) encompass a panel of blood tests that assess hepatic integrity
and function. Understanding patterns of elevation guides diagnosis.

Hepatocellular pattern (elevated transaminases):
- ALT (alanine aminotransferase) is more specific for hepatocyte injury than AST
- AST/ALT ratio >2:1 suggests alcoholic liver disease
- Mild elevation (1-3x ULN): drug-induced, NAFLD, viral hepatitis (early/resolved)
- Moderate elevation (3-10x ULN): acute viral hepatitis, drug toxicity, ischemia
- Severe elevation (>10x ULN): acute viral hepatitis, acetaminophen toxicity, ischemic hepatitis

Cholestatic pattern (elevated alkaline phosphatase and GGT):
- ALP elevation with elevated GGT confirms hepatic origin
- Suggests biliary obstruction, primary biliary cholangitis, PSC

Mixed pattern suggests overlap conditions or drug toxicity.

Bilirubin interpretation:
- Elevated direct (conjugated) bilirubin: hepatocellular or cholestatic disease
- Elevated indirect (unconjugated) bilirubin: hemolysis or Gilbert syndrome
- Total bilirubin >3 mg/dL typically causes jaundice

Albumin and PT/INR reflect synthetic function — low albumin and elevated INR indicate
significant hepatic dysfunction.

Causes of severe transaminase elevation include:
1. Acute viral hepatitis (A, B, C, D, E)
2. Autoimmune hepatitis
3. Drug-induced liver injury (DILI) — acetaminophen most common
4. Ischemic hepatitis (shock liver)
5. Wilson's disease in young patients
        """,
        authors=["Kwo PY", "Cohen SM", "Lim JK"],
        journal="Gastroenterology",
        year=2017,
        doi="10.1053/j.gastro.2016.12.004",
        category="hepatology",
    ),
    ArticleCreate(
        title="Thyroid Function Tests: Diagnosis of Thyroid Disorders",
        content="""
Thyroid function testing is essential for diagnosing thyroid disorders. The hypothalamic-
pituitary-thyroid axis regulates thyroid hormone production through feedback mechanisms.

TSH (Thyroid Stimulating Hormone):
- Normal range: 0.4-4.0 mIU/L
- First-line screening test due to high sensitivity
- Elevated TSH (>4.0): hypothyroidism (primary)
- Suppressed TSH (<0.1): hyperthyroidism or secondary hypothyroidism

Primary Hypothyroidism:
- Elevated TSH + Low FT4
- Most common cause: Hashimoto's thyroiditis (autoimmune)
- Also: iodine deficiency, thyroidectomy, radioiodine therapy, medications (amiodarone, lithium)
- Symptoms: fatigue, weight gain, cold intolerance, constipation, bradycardia
- Treatment: levothyroxine (T4), target TSH 0.5-2.0 mIU/L

Subclinical Hypothyroidism:
- Elevated TSH + Normal FT4
- Treatment threshold: TSH >10 or symptoms present

Hyperthyroidism:
- Low TSH + Elevated FT4 and/or FT3
- Causes: Graves' disease (most common, TSH receptor antibodies), toxic multinodular goiter, thyroiditis
- Symptoms: weight loss, palpitations, heat intolerance, tremor, exophthalmos (Graves')

Subclinical Hyperthyroidism:
- Low TSH + Normal FT4/FT3

Additional tests:
- Anti-TPO antibodies: Hashimoto's thyroiditis
- TSH receptor antibodies (TRAb): Graves' disease
- Thyroglobulin: thyroid cancer monitoring
        """,
        authors=["Garber JR", "Cobin RH", "Gharib H"],
        journal="Endocrine Practice",
        year=2012,
        doi="10.4158/EP.18.S2.1",
        category="endocrinology",
    ),
    ArticleCreate(
        title="Chronic Kidney Disease: Diagnosis, Classification and Management",
        content="""
Chronic kidney disease (CKD) is defined as abnormalities of kidney structure or function
present for >3 months, with implications for health.

Diagnostic criteria (KDIGO 2012):
- Markers of kidney damage: albuminuria (ACR ≥30 mg/g), abnormal urinary sediment,
  histologic abnormalities, structural abnormalities, history of kidney transplantation
- Decreased GFR: eGFR <60 mL/min/1.73m²

Laboratory findings in CKD:
- Elevated serum creatinine and BUN
- Decreased eGFR (calculated by CKD-EPI or MDRD)
- Anemia: normocytic, due to decreased erythropoietin
- Metabolic acidosis: decreased bicarbonate
- Hyperphosphatemia and hypocalcemia
- Hyperkalemia in advanced stages
- Proteinuria on urinalysis

CKD Staging by GFR:
- Stage 1: eGFR ≥90 (kidney damage with normal or high GFR)
- Stage 2: eGFR 60-89 (mildly decreased)
- Stage 3a: eGFR 45-59 (mild-moderately decreased)
- Stage 3b: eGFR 30-44 (moderate-severely decreased)
- Stage 4: eGFR 15-29 (severely decreased)
- Stage 5: eGFR <15 (kidney failure)

Causes: diabetic nephropathy (most common), hypertensive nephrosclerosis,
glomerulonephritis, polycystic kidney disease, recurrent pyelonephritis.

Management:
- Control blood pressure (target <130/80 mmHg)
- RAAS blockade (ACE inhibitors or ARBs) for proteinuria
- Glycemic control in diabetics
- Dietary protein and phosphate restriction
- Manage anemia with ESA and iron
- Prepare for renal replacement therapy in stage 4-5
        """,
        authors=["Inker LA", "Astor BC", "Fox CH"],
        journal="Annals of Internal Medicine",
        year=2014,
        doi="10.7326/M14-1539",
        category="nephrology",
    ),
    ArticleCreate(
        title="PSA Testing and Prostate Cancer Detection",
        content="""
Prostate-specific antigen (PSA) is a serine protease produced by prostate epithelial cells.
While organ-specific, it is not cancer-specific.

PSA interpretation:
- Normal: PSA <4.0 ng/mL (age-adjusted ranges are preferred)
- Age-specific ranges: 40-49 years <2.5; 50-59 years <3.5; 60-69 years <4.5; 70-79 years <6.5
- PSA 4-10 ng/mL: "gray zone" — 25% risk of prostate cancer
- PSA >10 ng/mL: >50% risk of prostate cancer
- PSA >20 ng/mL: likely locally advanced or metastatic disease

PSA density (PSA/prostate volume):
- <0.15: lower risk
- >0.15: higher risk of significant cancer

PSA velocity:
- Rise >0.75 ng/mL/year: concerning for cancer

Free/total PSA ratio:
- Low free PSA (<10%): higher risk of malignancy
- High free PSA (>25%): lower risk, BPH more likely

Benign causes of PSA elevation:
- Benign prostatic hyperplasia (BPH) — most common
- Prostatitis (especially bacterial) — can cause dramatic elevation
- Prostate biopsy, digital rectal exam
- Ejaculation within 48 hours
- Urinary retention

Diagnosis requires prostate biopsy. MRI-guided biopsy (mpMRI) improves detection of
clinically significant cancer (Gleason ≥7) while reducing detection of insignificant cancers.

Gleason grading and Grade Groups predict cancer aggressiveness and guide treatment decisions.
        """,
        authors=["Carter HB", "Albertsen PC", "Barry MJ"],
        journal="Journal of Urology",
        year=2013,
        doi="10.1016/j.juro.2013.07.015",
        category="oncology",
    ),
]


def main():
    print(f"Seeding {len(SAMPLE_ARTICLES)} medical articles...")
    for article_data in SAMPLE_ARTICLES:
        try:
            article = create_and_index_article(article_data)
            print(f"  Indexed: {article.title} ({len(article.chunk_ids)} chunks)")
        except Exception as e:
            print(f"  Failed: {article_data.title}: {e}")
    print("Done.")


if __name__ == "__main__":
    main()
