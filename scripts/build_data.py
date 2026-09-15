#!/usr/bin/env python3
"""
Build SkinPredict's runtime data from the raw Kaggle dataset.

    kaggle datasets download nadyinky/sephora-products-and-skincare-reviews
    unzip sephora-products-and-skincare-reviews.zip -d raw/
    python3 scripts/build_data.py --raw raw/ --out data/

Outputs two files consumed by app/api/ratings/route.js:

  products.json   product metadata for display, one row per scored product
  tag_stats.json  per product, review counts for every observed combination of
                  profile tags, stored as {tag_bitmask: [recommended, total]}

The bitmask layout is positional over TAGS below, and TAGS is written into
tag_stats.json so the API can assert the two never drift apart.

Why precomputed counts instead of shipping the reviews: both models only ever
need counts, never review text. Naive Bayes needs the per-tag totals, which are
the single-bit masks; the Beta needs reviews carrying *all* selected tags, which
is the union mask. Storing the 2**8 possible combinations is a few MB, whereas
the ~926k raw reviews would be ~115MB bundled into the serverless function.
"""

import argparse
import csv
import glob
import json
import os
import sys
from collections import defaultdict
from itertools import combinations

csv.field_size_limit(sys.maxsize)

# Positional: index in this list == bit position in the mask. Must match the
# `id` values in SKIN_KEYWORDS in app/page.js.
TAGS = [
    "dry",
    "oily",
    "combination",
    "sensitive",
    "acne",
    "wrinkles",
    "hyperpigmentation",
    "brightening",
]
TAG_INDEX = {t: i for i, t in enumerate(TAGS)}

# Skin type comes from the reviewer's self-reported `skin_type` column rather
# than from keyword matching. It is far more reliable: for the most-reviewed
# product, keyword matching identified 22 combination-skin reviewers where the
# column reports 8,204. Note the column also has "normal", which is not one of
# our tags, so those reviews simply carry no skin-type tag.
SKIN_TYPE_TAGS = {"dry": "dry", "oily": "oily", "combination": "combination"}

# Concerns have no structured equivalent, so they stay keyword-matched over
# review text.
CONCERN_KEYWORDS = {
    "sensitive": ["sensitive", "irritated", "redness", "reactive"],
    "acne": ["acne", "pimple", "breakout", "blemish"],
    "wrinkles": [
        "wrinkle",
        "fine line",
        "anti-aging",
        "anti aging",
        "antiaging",
        "sagging",
        "firmness",
        "elasticity",
    ],
    "hyperpigmentation": [
        "hyperpigmentation",
        "hyper-pigmentation",
        "dark spot",
        "discoloration",
        "melasma",
        "uneven skin tone",
        "sun spot",
    ],
    "brightening": [
        "brightening",
        "brighten",
        "radiance",
        "radiant",
        "glow",
        "dull",
    ],
}


def tag_review(row):
    """Return the tag bitmask for one raw review row."""
    mask = 0

    skin_tag = SKIN_TYPE_TAGS.get((row.get("skin_type") or "").strip().lower())
    if skin_tag:
        mask |= 1 << TAG_INDEX[skin_tag]

    text = (row.get("review_text") or "").lower()
    if text:
        for tag, words in CONCERN_KEYWORDS.items():
            if any(w in text for w in words):
                mask |= 1 << TAG_INDEX[tag]

    return mask


def subset_masks(mask):
    """Every submask of `mask`, including 0 (the all-reviews bucket).

    A review counts toward a query if it carries all of the queried tags, so it
    contributes to each submask of its own tag set.
    """
    bits = [i for i in range(len(TAGS)) if mask >> i & 1]
    for size in range(len(bits) + 1):
        for combo in combinations(bits, size):
            sub = 0
            for b in combo:
                sub |= 1 << b
            yield sub


def load_products(raw_dir):
    path = os.path.join(raw_dir, "product_info.csv")
    with open(path, newline="", encoding="utf8") as fh:
        return {
            r["product_id"]: r
            for r in csv.DictReader(fh)
            if r.get("primary_category") == "Skincare"
        }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--raw", required=True, help="directory holding the unzipped CSVs")
    ap.add_argument("--out", required=True, help="directory to write JSON into")
    ap.add_argument(
        "--min-reviews",
        type=int,
        default=10,
        help="minimum usable reviews for a product to be scored (default 10)",
    )
    args = ap.parse_args()

    products = load_products(args.raw)
    print(f"skincare products in catalog: {len(products)}")

    # product_id -> {mask: [recommended, total]}
    stats = defaultdict(lambda: defaultdict(lambda: [0, 0]))
    seen = skipped_blank = skipped_nonskincare = 0

    review_files = sorted(glob.glob(os.path.join(args.raw, "reviews_*.csv")))
    if not review_files:
        sys.exit(f"no reviews_*.csv found in {args.raw}")

    for path in review_files:
        with open(path, newline="", encoding="utf8") as fh:
            for row in csv.DictReader(fh):
                seen += 1
                pid = row["product_id"]
                if pid not in products:
                    skipped_nonskincare += 1
                    continue

                # `is_recommended` did not exist before mid-2017 and is blank for
                # every review from 2008-2016. Treating blank as "not recommended"
                # would make the score partly a measure of review age, so these
                # rows are dropped as missing data.
                raw_rec = row["is_recommended"]
                if raw_rec not in ("0.0", "1.0"):
                    skipped_blank += 1
                    continue
                recommended = 1 if raw_rec == "1.0" else 0

                buckets = stats[pid]
                for sub in subset_masks(tag_review(row)):
                    entry = buckets[sub]
                    entry[0] += recommended
                    entry[1] += 1

        print(f"  read {os.path.basename(path)} (running total {seen} rows)")

    print(f"\nrows read: {seen}")
    print(f"  dropped, not skincare:        {skipped_nonskincare}")
    print(f"  dropped, blank is_recommended:{skipped_blank}")

    out_products = []
    out_stats = {}
    dropped_thin = 0

    for pid, buckets in stats.items():
        total = buckets[0][1]
        if total < args.min_reviews:
            dropped_thin += 1
            continue
        meta = products[pid]
        price = meta.get("price_usd") or ""
        out_products.append(
            {
                "product_id": pid,
                "product_name": meta["product_name"],
                "brand_name": meta["brand_name"],
                "price": float(price) if price else None,
                "total_reviews": total,
                "total_recommended": buckets[0][0],
                "p_recommended": buckets[0][0] / total,
            }
        )
        out_stats[pid] = {str(m): v for m, v in sorted(buckets.items())}

    print(f"  dropped, under {args.min_reviews} usable reviews: {dropped_thin}")
    print(f"\nproducts scored: {len(out_products)}")

    out_products.sort(key=lambda p: -p["total_reviews"])

    os.makedirs(args.out, exist_ok=True)
    p_path = os.path.join(args.out, "products.json")
    s_path = os.path.join(args.out, "tag_stats.json")
    with open(p_path, "w", encoding="utf8") as fh:
        json.dump(out_products, fh)
    with open(s_path, "w", encoding="utf8") as fh:
        json.dump({"tags": TAGS, "products": out_stats}, fh)

    for path in (p_path, s_path):
        print(f"wrote {path}  ({os.path.getsize(path)/1024/1024:.2f} MB)")


if __name__ == "__main__":
    main()
