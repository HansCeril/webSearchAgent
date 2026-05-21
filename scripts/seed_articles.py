#!/usr/bin/env python3
"""Seed the Qdrant collection and PostgreSQL with example medical articles."""
import sys
import os
import asyncio
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv()

from src.models.article import ArticleCreate
from src.services.article_service import create_and_index_article
from src.storage.database import init_db, get_session_maker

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

Bilirubin interpretation:
- Elevated direct (conjugated) bilirubin: hepatocellular or cholestatic disease
- Elevated indirect (unconjugated) bilirubin: hemolysis or Gilbert syndrome

Albumin and PT/INR reflect synthetic function — low albumin and elevated INR indicate
significant hepatic dysfunction.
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
TSH (Thyroid Stimulating Hormone):
- Normal range: 0.4-4.0 mIU/L
- First-line screening test due to high sensitivity
- Elevated TSH (>4.0): primary hypothyroidism
- Suppressed TSH (<0.1): hyperthyroidism

Primary Hypothyroidism:
- Elevated TSH + Low FT4
- Most common cause: Hashimoto's thyroiditis (autoimmune)
- Treatment: levothyroxine (T4), target TSH 0.5-2.0 mIU/L

Hyperthyroidism:
- Low TSH + Elevated FT4 and/or FT3
- Causes: Graves' disease, toxic multinodular goiter, thyroiditis
        """,
        authors=["Garber JR"],
        journal="Endocrine Practice",
        year=2012,
        doi="10.4158/EP.18.S2.1",
        category="endocrinology",
    ),
    ArticleCreate(
        title="Chronic Kidney Disease: Diagnosis and Classification",
        content="""
CKD is defined as abnormalities of kidney structure or function present for >3 months.

Laboratory findings in CKD:
- Elevated serum creatinine and BUN
- Decreased eGFR (CKD-EPI equation)
- Normocytic anemia due to decreased erythropoietin
- Metabolic acidosis, hyperphosphatemia, hyperkalemia

CKD Staging by GFR:
- Stage 1: eGFR >=90
- Stage 2: eGFR 60-89
- Stage 3a: eGFR 45-59
- Stage 3b: eGFR 30-44
- Stage 4: eGFR 15-29
- Stage 5: eGFR <15 (kidney failure)

Management: RAAS blockade, glycemic control, prepare for renal replacement therapy in stage 4-5.
        """,
        authors=["Inker LA"],
        journal="Annals of Internal Medicine",
        year=2014,
        doi="10.7326/M14-1539",
        category="nephrology",
    ),
    ArticleCreate(
        title="PSA Testing and Prostate Cancer Detection",
        content="""
PSA interpretation:
- Normal: PSA <4.0 ng/mL
- PSA 4-10 ng/mL: 25% risk of prostate cancer
- PSA >10 ng/mL: >50% risk of prostate cancer

Benign causes of PSA elevation:
- Benign prostatic hyperplasia (BPH) — most common
- Prostatitis (bacterial) — can cause dramatic elevation

Free/total PSA ratio:
- Low free PSA (<10%): higher risk of malignancy
- High free PSA (>25%): lower risk, BPH more likely

Diagnosis requires prostate biopsy. MRI-guided biopsy improves detection of clinically significant cancer.
        """,
        authors=["Carter HB"],
        journal="Journal of Urology",
        year=2013,
        doi="10.1016/j.juro.2013.07.015",
        category="oncology",
    ),
]


async def main():
    import src.storage.db_models  # noqa: F401 — register tables
    await init_db()

    async_session = get_session_maker()
    async with async_session() as db:
        print(f"Seeding {len(SAMPLE_ARTICLES)} medical articles...")
        for article_data in SAMPLE_ARTICLES:
            try:
                article = await create_and_index_article(db, article_data)
                print(f"  Indexed: {article.title} ({len(article.chunk_ids)} chunks)")
            except Exception as e:
                print(f"  Failed: {article_data.title}: {e}")
    print("Done.")


if __name__ == "__main__":
    asyncio.run(main())
