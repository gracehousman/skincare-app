import { readFileSync } from 'fs'
import { join } from 'path'

const products = JSON.parse(readFileSync(join(process.cwd(), 'data/products.json'), 'utf8'))
const tagStats = JSON.parse(readFileSync(join(process.cwd(), 'data/tag_stats.json'), 'utf8'))

// Bit position per tag, matching the order written by scripts/build_data.py.
const TAGS = tagStats.tags
const TAG_BIT = new Map(TAGS.map((tag, i) => [tag, 1 << i]))
const STATS = tagStats.products

// Both models read precomputed counts rather than raw reviews: neither ever
// needs review text, only totals. STATS[product][mask] is [recommended, total]
// over the reviews carrying every tag in `mask`. Mask 0 is all reviews.
function counts(buckets, mask) {
  return buckets[mask] ?? [0, 0]
}

function computeBayes(buckets, userTags) {
  const [numLike, total] = counts(buckets, 0)
  if (total === 0) return 0

  const numNotLike = total - numLike

  // Laplace smoothing, applied to the class priors for the same reason it is
  // applied to the conditionals below. Unsmoothed, a product whose reviewers all
  // recommended it gets pNotLike = 0, which zeroes notLikeScore permanently: no
  // amount of tag evidence can move it off exactly 1.0, so it outranks every
  // other product for every possible profile.
  const pLike = (numLike + 1) / (total + 2)
  const pNotLike = (numNotLike + 1) / (total + 2)

  let likeScore = pLike
  let notLikeScore = pNotLike

  for (const tag of userTags) {
    const bit = TAG_BIT.get(tag)
    if (bit === undefined) continue

    const [tagLike, tagTotal] = counts(buckets, bit)
    const tagNotLike = tagTotal - tagLike

    // Laplace smoothing
    const pTagGivenLike = (tagLike + 1) / (numLike + 2)
    const pTagGivenNotLike = (tagNotLike + 1) / (numNotLike + 2)

    likeScore *= pTagGivenLike
    notLikeScore *= pTagGivenNotLike
  }

  // Normalize to obtain P(Like | Tags)
  const totalScore = likeScore + notLikeScore
  if (totalScore === 0) return 0

  return likeScore / totalScore
}

function computeBeta(buckets, mask) {
  const [k, n] = counts(buckets, mask)
  return { alpha: k + 1, beta: n - k + 1, k, n }
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}))
  const userTags = Array.isArray(body.userTags)
    ? body.userTags.filter(tag => TAG_BIT.has(tag))
    : []

  let mask = 0
  for (const tag of userTags) mask |= TAG_BIT.get(tag)

  const results = products.map(product => {
    const buckets = STATS[product.product_id] ?? {}
    const bayes_p = computeBayes(buckets, userTags)
    const { alpha, beta, k, n } = computeBeta(buckets, mask)

    return {
      product_id:   product.product_id,
      product_name: product.product_name,
      brand_name:   product.brand_name,
      price:        product.price,
      bayes_p,
      alpha,
      beta,
      k,
      n,
    }
  })

  results.sort((a, b) => b.bayes_p - a.bayes_p)
  return Response.json(results)
}
