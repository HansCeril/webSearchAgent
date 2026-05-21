#!/usr/bin/env python3
"""
Index all scientific articles from data/articles/ into Qdrant + PostgreSQL.

Supports:
  - .json files : {title, content, authors, journal, year, doi, category}
  - .pdf files  : text extracted via pypdf
                  optional metadata from <name>.meta.json

Usage:
  uv run python scripts/index_articles_from_disk.py [--dir data/articles]
"""

import sys
import os
import asyncio
import json
import argparse
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv()

from src.models.article import ArticleCreate
from src.services.article_service import create_and_index_article, list_articles
from src.storage.database import init_db, get_session_maker


def _extract_pdf_text(path: Path) -> str:
    try:
        from pypdf import PdfReader
        reader = PdfReader(str(path))
        parts = [page.extract_text() or "" for page in reader.pages]
        return "\n\n".join(parts).strip()
    except ImportError:
        print("  [!] pypdf not installed — install with: uv add pypdf")
        return ""


def _load_meta(path: Path) -> dict:
    meta_path = path.with_suffix("").with_suffix(".meta.json")
    if meta_path.exists():
        with open(meta_path) as f:
            return json.load(f)
    return {}


def _infer_category(path: Path, default: str = "general") -> str:
    """Use the parent directory name as the category if it matches a known specialty."""
    known = {
        "hematology", "hepatology", "endocrinology", "nephrology",
        "oncology", "cardiology", "neurology", "infectiology",
        "rheumatology", "general",
    }
    parent = path.parent.name.lower()
    return parent if parent in known else default


def collect_articles(root: Path) -> list[ArticleCreate]:
    articles: list[ArticleCreate] = []
    seen_paths: set[str] = set()

    for json_file in sorted(root.rglob("*.json")):
        # Skip meta files and README
        if json_file.name.endswith(".meta.json") or json_file.name == "README.md":
            continue
        if str(json_file) in seen_paths:
            continue
        seen_paths.add(str(json_file))

        try:
            with open(json_file) as f:
                data = json.load(f)

            if not data.get("title") or not data.get("content"):
                print(f"  [skip] {json_file.name} — missing title or content")
                continue

            articles.append(ArticleCreate(
                title=data["title"],
                content=data["content"],
                authors=data.get("authors", []),
                journal=data.get("journal"),
                year=data.get("year"),
                doi=data.get("doi"),
                category=data.get("category", _infer_category(json_file)),
            ))
        except Exception as e:
            print(f"  [error] {json_file.name}: {e}")

    for pdf_file in sorted(root.rglob("*.pdf")):
        if str(pdf_file) in seen_paths:
            continue
        seen_paths.add(str(pdf_file))

        text = _extract_pdf_text(pdf_file)
        if not text:
            print(f"  [skip] {pdf_file.name} — no text extracted")
            continue

        meta = _load_meta(pdf_file)
        title = meta.get("title") or pdf_file.stem.replace("_", " ").title()

        articles.append(ArticleCreate(
            title=title,
            content=text,
            authors=meta.get("authors", []),
            journal=meta.get("journal"),
            year=meta.get("year"),
            doi=meta.get("doi"),
            category=meta.get("category", _infer_category(pdf_file)),
        ))

    return articles


async def main(articles_dir: str) -> None:
    import src.storage.db_models  # noqa: F401 — register tables
    await init_db()

    root = Path(articles_dir)
    if not root.exists():
        print(f"[!] Directory not found: {root}")
        sys.exit(1)

    print(f"Scanning {root.resolve()} …")
    candidates = collect_articles(root)
    print(f"Found {len(candidates)} article(s) to process\n")

    if not candidates:
        print("Nothing to index.")
        return

    async_session = get_session_maker()
    async with async_session() as db:
        # Get already-indexed titles to skip duplicates
        existing = await list_articles(db)
        existing_titles = {a.title.strip().lower() for a in existing}

        indexed = 0
        skipped = 0
        failed = 0

        for article_data in candidates:
            normalized = article_data.title.strip().lower()
            if normalized in existing_titles:
                print(f"  [skip]  {article_data.title[:60]} — already indexed")
                skipped += 1
                continue
            try:
                article = await create_and_index_article(db, article_data)
                print(f"  [ok]    {article.title[:60]} ({len(article.chunk_ids)} chunks)")
                existing_titles.add(normalized)
                indexed += 1
            except Exception as e:
                print(f"  [fail]  {article_data.title[:60]}: {e}")
                failed += 1

    print(f"\nDone — {indexed} indexed, {skipped} skipped, {failed} failed.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Index articles from disk into Qdrant + PostgreSQL")
    parser.add_argument("--dir", default="data/articles", help="Root directory to scan")
    args = parser.parse_args()
    asyncio.run(main(args.dir))
