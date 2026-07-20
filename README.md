# SkinPredict

SkinPredict is a data-driven skincare recommendation system that estimates the probability that a user will like a skincare product based on their skincare profile, rather than relying on generic review scores. It ranks products using a Naive Bayes estimate of the probability that a user will recommend a product given their skincare profile. It also visualizes the corresponding Beta posterior based on reviewers with matching profiles.

## Motivation

Traditional skincare ratings average together reviews from people with completely different skin types and concerns. A product that works well for someone with oily skin may perform poorly for someone with dry or sensitive skin, yet both contribute equally to an overall rating.

This project personalizes product recommendations by estimating:

**P(user likes product | user's skincare profile)**

The goal is to help users purchase products that better match their skin, reducing wasted purchases and unnecessary consumption.

## Demo

**Live application:** [skinpredict.vercel.app/](https://skinpredict.vercel.app/)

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

The first model uses a Beta distribution to estimate the recommendation probability among reviewers whose skincare profiles match the user's selected tags.

For each product:

1. Find reviews whose tags contain **all** of the user's selected tags.
2. Count successes (reviewer recommends the product) and failures (reviewer does not).

The posterior is **Beta(α, β)** where:

- α = successes + 1
- β = failures + 1

The application displays the Beta distribution (canvas plot), posterior mean, and distribution width. A narrow distribution indicates that the recommendation probability is estimated with high confidence, while a wide distribution shows greater uncertainty. This provides users with more information than a single probability estimate by conveying both the recommendation probability and the confidence in that estimate.

### Limitation of the Beta model

As users add more profile tags, the number of matching reviews decreases dramatically. For uncommon combinations of skin characteristics, there may be very few matching reviews, making the distribution unreliable.

## Method 2: Naive Bayes Inference

The second recommendation probability is computed using a binary Naive Bayes classifier. The goal is to estimate:

**P(Like | Tags)**

Using Bayes' Rule,


**P(Like | Tags) = (P(Tags | Like) · P(Like)) / P(Tags)**

where

- **Like** denotes that a reviewer recommends the product.
- **Tags** denotes the user's selected skincare profile.

Naive Bayes assumes that tags are conditionally independent given whether a reviewer recommends the product:

**P(Tags | Like) = ∏ᵢ P(Tᵢ | Like)**

**P(Tags | Not Like) = ∏ᵢ P(Tᵢ | Not Like)**

For every product, the model computes:

- **P(Like)** — probability of reviewers recommending the product
- **P(Not Like)** — probability of reviewers not recommending the product
- **P(Tag | Like)** — probability that a recommending review contains a given tag
- **P(Tag | Not Like)** — probability that a non-recommending review contains a given tag

The denominator is computed using the Law of Total Probability:

**P(Tags) = P(Tags | Like) · P(Like) + P(Tags | Not Like) · P(Not Like)**

Substituting the Naive Bayes assumption gives

**P(Tags) = P(Like) · ∏ᵢ P(Tᵢ | Like) + P(Not Like) · ∏ᵢ P(Tᵢ | Not Like)**

Laplace smoothing is applied when estimating conditional probabilities to prevent unseen tags from assigning zero probability to a product.

Unlike the Beta model, Naive Bayes uses all reviews, making it more accurate when exact profile matches are rare. Products are **ranked by the Bayes estimate**.

### Limitation of the Bayes model

The model assumes that tags are conditionally independent given whether a reviewer recommends the product. In practice, skincare traits are often correlated, but these interactions are not explicitly modeled.

## Comparing the Models

Both models estimate the same probability from different perspectives.

| | Beta distribution | Naive Bayes |
|---|-------------------|-------------|
| **Advantages** | Uses only reviewers with an identical profile; no independence assumptions; uncertainty visualization | Uses every available review; stable for rare profile combinations |
| **Limitations** | Requires sufficient matching reviews; performance degrades when matching reviews are scarce | Assumes conditional independence between tags given the recommendation outcome; cannot represent interactions between characteristics |

## Divergence Analysis

The application compares the Beta posterior mean with the Naive Bayes estimate. If they differ by more than **5%**, the user receives an explanation, for example:

- People with your exact skin profile like this product less than you'd expect from your individual skin traits alone
- People with your exact skin profile like this product more than you'd expect from your individual skin traits alone
- Only __ exact matches for your profile — the Beta is working off sparse data, so the Bayes estimate is more reliable here.
- With __ exact matches for your profile, the Beta has enough data to be a reliable estimator — it is more reliable than the Bayes here.

## Results

Across most products, the Beta posterior mean and Naive Bayes posterior probability were similar, suggesting that the conditional independence assumption has relatively little effect on the recommendation estimates for the products analyzed.

Rankings also change meaningfully for different skincare profiles, demonstrating that recommendations are personalized rather than simply reflecting overall product popularity. For example, sensitive-skin users had **Farmacy Green Clean Makeup Removing Cleansing Balm** ranked highly and **Josie Maran 100% Pure Argan Oil** ranked much lower, which aligns with expectations.

## Limitations

Current keyword tagging is relatively simple. For example, a review stating *"This product made my skin sensitive"* would still be tagged as a review from someone with sensitive skin.

The current proof of concept analyzes only the ten most-reviewed products in the dataset. Results should not be interpreted as representative of the full Sephora product catalog.

## Future Work

- Expand to all Sephora products
- Improve review tagging
- Personalize recommendations using user feedback over time

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React, Next.js, Tailwind CSS |
| **Backend** | Next.js API route (`/api/ratings`) — Naive Bayes inference and Beta posterior computation in JavaScript |
| **Visualization** | Custom Canvas Beta distribution plot |
| **Data** | Pre-tagged Sephora review JSON bundled at build time |
| **Deployment** | Vercel |

---

## Local setup

**Prerequisites:** [Node.js](https://nodejs.org/) 20.9+, [npm](https://www.npmjs.com/), and optionally [GitHub CLI](https://cli.github.com/) for git authentication.

```bash
git clone https://github.com/gracehousman/skinpredict.git
cd skinpredict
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
2. Import `gracehousman/skinpredict` at [vercel.com/new](https://vercel.com/new).
3. Vercel auto-detects Next.js — no extra environment variables needed.

Or with the Vercel CLI:

```bash
npx vercel login
npx vercel link
npx vercel --prod
```