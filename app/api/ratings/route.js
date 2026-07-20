import { readFileSync } from 'fs'
import { join } from 'path'

const products = JSON.parse(readFileSync(join(process.cwd(), 'data/products.json'), 'utf8'))
const reviews = JSON.parse(readFileSync(join(process.cwd(), 'data/reviews_tagged.json'), 'utf8'))

function computeBayes(productReviews, userTags) {
  const total = productReviews.length
  if (total === 0) return 0

  // Count recommendations
  let numLike = 0
  for (const review of productReviews) {
    if (review.is_recommended === 1) numLike++
  }

  const numNotLike = total - numLike

  // Avoid degenerate cases
  if (numLike === 0) return 0
  if (numNotLike === 0) return 1

  const pLike = numLike / total
  const pNotLike = numNotLike / total

  let likeScore = pLike
  let notLikeScore = pNotLike

  for (const tag of userTags) {
    let tagLike = 0
    let tagNotLike = 0

    for (const review of productReviews) {
      if (!review.tags.includes(tag)) continue

      if (review.is_recommended === 1) {
        tagLike++
      } else {
        tagNotLike++
      }
    }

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

function computeBeta(productReviews, userTags) {
  const subset = productReviews.filter(r =>
    userTags.every(t => r.tags.includes(t))
  )

  let k = 0
  for (const review of subset) {
    k += review.is_recommended
  }
  const n = subset.length

  return { alpha: k + 1, beta: n - k + 1, k, n }
}

export async function POST(req) {
  const { userTags } = await req.json()

  const results = products.map(product => {
    const productReviews = reviews.filter(r => r.product_id === product.product_id)
    const bayes_p = computeBayes(productReviews, userTags)
    const { alpha, beta, k, n } = computeBeta(productReviews, userTags)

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