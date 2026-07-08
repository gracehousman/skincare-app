# Skincare Recommendation Engine

A data-driven skincare recommendation system that estimates the probability that a user will like a skincare product based on their skincare profile, rather than relying on generic review scores.

Built as the final project for **CS109: Introduction to Probability for Computer Scientists**.

## Motivation

Traditional skincare ratings average together reviews from people with completely different skin types and concerns. A product that works well for someone with oily skin may perform poorly for someone with dry or sensitive skin, yet both contribute equally to an overall rating.

This project personalizes product recommendations by estimating:

**P(user likes product | user's skincare profile)**

The goal is to help users purchase products that better match their skin, reducing wasted purchases and unnecessary consumption.

## Demo

**Live application:** [skincare-app-kappa.vercel.app](https://skincare-app-kappa.vercel.app/)

Select skin type and concern tags, then view products ranked by personalized recommendation probability. Click any product to expand its Beta distribution and compare it against the Naive Bayes estimate.

## Dataset

**[Sephora Products and Skincare Reviews](https://www.kaggle.com/datasets/nadyinky/sephora-products-and-skincare-reviews)** (Kaggle)

The source dataset contains 8,000+ Sephora skincare products, product metadata, user review text, recommendation labels, and thousands of customer reviews.

For this project, the analysis focuses on the **10 products with the largest number of reviews** as an initial proof of concept. Reviews are preprocessed offline with keyword matching and stored as tagged JSON (`data/reviews_tagged.json`) for use by the app.

## User Profile

Users build a skincare profile by selecting any combination of tags:

| Category | Options |
|----------|---------|
| **Skin type** | Dry, Oily, Combination, Sensitive |
| **Skin concerns** | Acne, Anti-Aging, Dark Spots, Brightening |

Each review in the dataset is tagged using keyword matching so that reviews mentioning these characteristics can be compared against a user's profile.

## Method 1: Beta Distribution

The first model uses a Bayesian Beta distribution to estimate the probability that someone with an **identical** skincare profile recommends a product.

For each product:

1. Find reviews whose tags contain **all** of the user's selected tags.
2. Count successes (reviewer recommends the product) and failures (reviewer does not).

The posterior is **Beta(α, β)** where:

- α = successes + 1
- β = failures + 1

The application displays the Beta distribution (canvas plot), posterior mean, and distribution width. A narrow distribution indicates many matching reviews; a wide distribution indicates sparse evidence.

### Limitation of the Beta model

As users add more profile tags, the number of matching reviews decreases dramatically. For uncommon combinations of skin characteristics, there may be very few—or even zero—matching reviews. To overcome this data sparsity problem, a second probabilistic model was developed.

## Method 2: Naive Bayes Inference

The recommendation probability is computed using Bayes' Rule. The desired quantity is **P(Like | Tags)**:

```
P(Like | Tags) = P(Tags | Like) · P(Like) / P(Tags)
```

Assuming conditional independence of tags:

```
P(Like | Tags) ∝ P(Like) · ∏ᵢ P(Tᵢ | Like) / ∏ᵢ P(Tᵢ)
```

For every product, the model computes:

- **P(Like)** — fraction of reviewers recommending the product
- **P(Tag | Like)** — fraction of recommending reviewers whose review contains a given tag
- **P(Tag)** — fraction of all reviews containing the tag

Unlike the Beta model, Naive Bayes uses all reviews, making it more robust when exact profile matches are rare. Products are **ranked by the Bayes estimate**.

## Comparing the Models

Both models estimate the same probability from different perspectives.

| | Beta distribution | Naive Bayes |
|---|-------------------|-------------|
| **Advantages** | Uses only reviewers with an identical profile; no independence assumptions; uncertainty visualization | Uses every available review; stable for rare profile combinations |
| **Limitations** | Requires sufficient matching reviews; poor on sparse data | Assumes tags are conditionally independent; cannot represent interactions between characteristics |

## Divergence Analysis

The application compares the Beta posterior mean with the Naive Bayes estimate. If they differ by more than **5%**, the user receives an explanation, for example:

- People with your exact profile liked this product more or less than expected from individual traits alone.
- The Beta estimate is based on sparse data (< 20 exact matches), so Bayes is more reliable.
- The Beta estimate has sufficient data (≥ 20 exact matches) and may better represent users with your profile.

## Results

Across most products, the Beta mean and Bayes estimate were remarkably similar, suggesting that the conditional independence assumption has relatively little effect in practice.

Rankings also change meaningfully for different skincare profiles, demonstrating that recommendations are personalized rather than simply reflecting overall product popularity. For example, sensitive-skin users rank **Farmacy Green Clean Makeup Removing Cleansing Balm** highly, while **Josie Maran 100% Pure Argan Oil** ranks much lower for sensitive skin—behavior that aligns with common skincare expectations.

## Limitations

Current keyword tagging is relatively simple. For example, a review stating *"This product made my skin sensitive"* would still be tagged as a sensitive-skin review, even though the reviewer may not have naturally had sensitive skin.

Future improvements could include NLP-based review classification, context-aware tagging, negation detection, named entity recognition, and transformer-based text embeddings.

## Future Work

- Expand to all Sephora products
- Improve review tagging using modern NLP
- Learn tag relationships instead of assuming independence
- Incorporate star ratings and review sentiment
- Add collaborative filtering
- Personalize recommendations using user feedback over time

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React, Next.js, Tailwind CSS |
| **Backend** | Next.js API route (`/api/ratings`) — Bayes and Beta scoring in JavaScript |
| **Visualization** | Custom Canvas Beta distribution plot |
| **Data** | Pre-tagged Sephora review JSON bundled at build time |
| **Deployment** | Vercel |

## AI Assistance

Claude Sonnet 4.6 was used to build portions of the frontend, implement Beta distribution graphing, and assist with dataset integration and connecting the UI to the scoring API.

The statistical modeling, probabilistic analysis, project design, mathematical derivations, and interpretation of results were completed as part of the CS109 project.

## License

This project was developed as a final project for Stanford CS109 and is intended for educational purposes.

---

## Local setup

**Prerequisites:** [Node.js](https://nodejs.org/) 20.9+, [npm](https://www.npmjs.com/), and optionally [GitHub CLI](https://cli.github.com/) for git authentication.

```bash
git clone https://github.com/gracehousman/skincare-app.git
cd skincare-app
nvm use          # optional — pins Node 20 via .nvmrc
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Run production server |
| `npm run lint` | Run ESLint |

### Project structure

```
app/
  page.js              # Main UI and Beta curve visualization
  api/ratings/route.js # Bayes + Beta scoring API
data/
  products.json        # Product catalog (10 products)
  reviews_tagged.json  # Tagged Sephora reviews
```

Review data is bundled into the `/api/ratings` serverless function via `outputFileTracingIncludes` in `next.config.mjs`. No `.env` file or external API keys are required.

### Git authentication

Use a clean HTTPS remote (no embedded tokens). Authenticate with GitHub CLI:

```bash
gh auth login
gh auth setup-git
```

### Deploy on Vercel

1. Push this repo to GitHub.
2. Import `gracehousman/skincare-app` at [vercel.com/new](https://vercel.com/new).
3. Vercel auto-detects Next.js — no extra environment variables needed.

Or with the Vercel CLI:

```bash
npx vercel login
npx vercel link
npx vercel --prod
```
