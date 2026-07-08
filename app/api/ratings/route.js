import { readFileSync } from 'fs'
import { join } from 'path'

const products = JSON.parse(readFileSync(join(process.cwd(), 'data/products.json'), 'utf8'))
const reviews = JSON.parse(readFileSync(join(process.cwd(), 'data/reviews_tagged.json'), 'utf8'))

function computeBayes(productReviews, userTags) {
  const total = productReviews.length
  if (total === 0) return 0

  let num_rec = 0
  for (const review of productReviews) {
    if (review.is_recommended === 1) num_rec++
  }
  const p_rec = num_rec / total

  let p_tags_given_rec = 1
  let p_tags = 1

  for (const tag of userTags) {
    let count_tag = 0
    let count_tag_and_rec = 0

    for (const review of productReviews) {
      const hasTag = review.tags.includes(tag)
      if (hasTag) {
        count_tag++
        if (review.is_recommended === 1) count_tag_and_rec++
      }
    }

    if (count_tag === 0 || num_rec === 0) return 0

    p_tags_given_rec *= count_tag_and_rec / num_rec
    p_tags           *= count_tag / total
  }

  return Math.min(1, Math.max(0, (p_tags_given_rec * p_rec) / p_tags))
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