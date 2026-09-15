'use client'
import { useState, useEffect, useRef } from 'react'

// How many products to reveal at a time in the results list.
const PAGE_SIZE = 10

const SKIN_KEYWORDS = [
  { id: 'dry',               label: 'Dry Skin' },
  { id: 'oily',              label: 'Oily Skin' },
  { id: 'combination',       label: 'Combination Skin' },
  { id: 'sensitive',         label: 'Sensitive Skin' },
  { id: 'acne',              label: 'Acne' },
  { id: 'wrinkles',          label: 'Anti-Aging' },
  { id: 'hyperpigmentation', label: 'Dark Spots' },
  { id: 'brightening',       label: 'Brightening' },
]

// Mutually exclusive: these come from the reviewer's self-reported skin_type
// field, which holds a single value, so no review can carry two of them. Letting
// a user pick two would leave the Beta with zero exact matches every time.
// Sensitive Skin is keyword-derived and co-occurs freely, so it is not in here.
const EXCLUSIVE_TAGS = ['dry', 'oily', 'combination']

function logGamma(z) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091,
    -1.231739572450155, 0.001208650973866179, -0.000005395239384953]
  let y = z, tmp = z + 5.5
  tmp -= (z + 0.5) * Math.log(tmp)
  let ser = 1.000000000190015
  for (let j = 0; j < 6; j++) { y++; ser += c[j] / y }
  return -tmp + Math.log(2.5066282746310005 * ser / z)
}

function betaPDF(x, a, b) {
  if (x <= 0 || x >= 1) return 0
  const logB = logGamma(a) + logGamma(b) - logGamma(a + b)
  return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - logB)
}

function BetaCurve({ alpha, beta, bayesP }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width, H = canvas.height
    const padX = 32, padY = 24
    const w = W - 2 * padX, h = H - 2 * padY

    ctx.clearRect(0, 0, W, H)

    const steps = 200
    const xs = Array.from({ length: steps }, (_, i) => 0.001 + (i / (steps - 1)) * 0.998)
    const ys = xs.map(x => betaPDF(x, alpha, beta))
    const maxY = Math.max(...ys, 0.01)
    const modeIdx = ys.indexOf(maxY)

    // shaded area up to mode
    ctx.beginPath()
    ctx.moveTo(padX, padY + h)
    for (let i = 0; i <= modeIdx; i++) {
      ctx.lineTo(padX + xs[i] * w, padY + h - (ys[i] / maxY) * h)
    }
    ctx.lineTo(padX + xs[modeIdx] * w, padY + h)
    ctx.closePath()
    const grad = ctx.createLinearGradient(0, padY, 0, padY + h)
    grad.addColorStop(0, '#b4521488')
    grad.addColorStop(1, '#b4521411')
    ctx.fillStyle = grad
    ctx.fill()

    // full curve
    ctx.beginPath()
    for (let i = 0; i < steps; i++) {
      const px = padX + xs[i] * w
      const py = padY + h - (ys[i] / maxY) * h
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
    }
    ctx.strokeStyle = '#b45214'
    ctx.lineWidth = 2
    ctx.stroke()

    // Bayes point estimate line
    const bayesPX = padX + bayesP * w
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(bayesPX, padY)
    ctx.lineTo(bayesPX, padY + h)
    ctx.strokeStyle = '#44403c'
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.setLineDash([])

    // x axis
    ctx.strokeStyle = '#e7e5e4'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(padX, padY + h)
    ctx.lineTo(padX + w, padY + h)
    ctx.stroke()

    // x axis labels
    ctx.fillStyle = '#a8a29e'
    ctx.font = '10px serif'
    ctx.textAlign = 'center'
    ;['0%', '25%', '50%', '75%', '100%'].forEach((l, i) => {
      ctx.fillText(l, padX + (i / 4) * w, padY + h + 14)
    })

    // Bayes label
    ctx.fillStyle = '#44403c'
    ctx.font = 'bold 10px serif'
    ctx.textAlign = bayesP > 0.5 ? 'right' : 'left'
    ctx.fillText(
      `Bayes: ${(bayesP * 100).toFixed(1)}%`,
      bayesPX + (bayesP > 0.5 ? -6 : 6),
      padY + 12
    )

    // Beta mean label
    const betaMean = alpha / (alpha + beta)
    const betaMeanPX = padX + betaMean * w
    ctx.fillStyle = '#b45214'
    ctx.font = 'bold 10px serif'
    ctx.textAlign = betaMean > 0.5 ? 'right' : 'left'
    ctx.fillText(
      `Beta mean: ${(betaMean * 100).toFixed(1)}%`,
      betaMeanPX + (betaMean > 0.5 ? -6 : 6),
      padY + 24
    )

  }, [alpha, beta, bayesP])

  return <canvas ref={canvasRef} width={400} height={180} className="w-full" />
}

function ProductCard({ product: r, rank }) {
  const [expanded, setExpanded] = useState(false)
  const betaMean = r.alpha / (r.alpha + r.beta)
  const divergence = Math.abs(r.bayes_p - betaMean)

  return (
    <div
      onClick={() => setExpanded(!expanded)}
      className="bg-white rounded-xl p-5 mb-3 border border-stone-100 shadow-sm cursor-pointer hover:border-amber-200 transition-all"
    >
      {/* header */}
      <div className="flex justify-between items-start">
        <div className="flex-1 pr-4">
          <p className="text-stone-300 text-xs mb-1">#{rank}</p>
          <p className="text-stone-800 font-medium leading-tight">{r.product_name}</p>
          <p className="text-stone-400 text-sm mt-0.5">{r.brand_name} · ${r.price}</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-amber-700 text-xl font-medium">{(r.bayes_p * 100).toFixed(1)}%</p>
          <p className="text-stone-400 text-xs">Bayes Probability</p>
        </div>
      </div>

      {/* summary stats */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-xs text-stone-400">
        <span>Beta({r.alpha}, {r.beta})</span>
        <span>{r.n} exact matches</span>
        <span>{r.k} recommended</span>
        {divergence > 0.05 && (
          <span className="text-amber-600">⚠ divergence {(divergence * 100).toFixed(1)}%</span>
        )}
      </div>

      {/* expanded */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-stone-100">
          <p className="text-xs text-stone-400 tracking-widest uppercase mb-4">
            Beta Distribution
          </p>

          <BetaCurve alpha={r.alpha} beta={r.beta} bayesP={r.bayes_p} />

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="bg-stone-50 rounded-lg p-3">
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-1">Bayes</p>
              <p className="text-amber-700 text-lg font-medium">{(r.bayes_p * 100).toFixed(1)}%</p>
            </div>
            <div className="bg-stone-50 rounded-lg p-3">
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-1">Beta Mean</p>
              <p className="text-amber-700 text-lg font-medium">{(betaMean * 100).toFixed(1)}%</p>
              <p className="text-stone-400 text-xs mt-1">{r.n} exact profile matches</p>
            </div>
          </div>

          {divergence > 0.05 && (
            <div className="mt-3 p-3 bg-amber-50 rounded-lg border border-amber-100">
              <p className="text-xs text-amber-700 mb-1">
                <strong>These estimates diverge by {(divergence * 100).toFixed(1)}%.</strong>
              </p>
              <p className="text-xs text-amber-700 mb-2">
                {r.bayes_p > betaMean
                  ? `People with your exact skin profile like this product less than you'd expect from your individual skin traits alone.`
                  : `People with your exact skin profile like this product more than you'd expect from your individual skin traits alone.`
                }
              </p>
              <p className="text-xs text-stone-400">
                {r.n < 20
                  ? `Only ${r.n} exact matches for your profile — the Beta is working off sparse data, so the Bayes estimate is more reliable here.`
                  : `With ${r.n} exact matches for your profile, the Beta has enough data to be a reliable estimator — it is more reliable than the Bayes here.`
                }
              </p>
            </div>
          )}
        </div>
      )}

      <p className="text-stone-200 text-xs mt-3 text-right">
        {expanded ? '▲ collapse' : '▼ expand distribution'}
      </p>
    </div>
  )
}

export default function Home() {
  const [selectedTags, setSelectedTags] = useState([])
  const [results, setResults] = useState(null)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const toggleTag = (id) => {
    setSelectedTags(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id)
      if (EXCLUSIVE_TAGS.includes(id)) {
        // Selecting a skin type replaces whichever one was already chosen.
        return [...prev.filter(x => !EXCLUSIVE_TAGS.includes(x)), id]
      }
      return [...prev, id]
    })
  }

  const fetchRatings = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/ratings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userTags: selectedTags })
      })
      if (!res.ok) throw new Error('Failed to fetch recommendations')
      const data = await res.json()
      setResults(data)
      setVisibleCount(PAGE_SIZE)
    } catch {
      setError('Something went wrong. Please try again.')
      setResults(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-stone-50 flex flex-col items-center py-16 px-4">

      {/* header */}
      <div className="text-center mb-10">
        <p className="text-xs text-amber-700 tracking-widest uppercase mb-3">Probability-Based Product Recommendations</p>
        <h1 className="text-4xl font-serif text-stone-800 mb-2">SkinPredict</h1>
        <p className="text-stone-400 text-sm max-w-sm mx-auto leading-relaxed">
          Bayes + Beta probability models, fit to Sephora product reviews.
        </p>
      </div>

      {/* selector */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-stone-100 max-w-lg w-full mb-6">
        <p className="text-xs text-stone-400 tracking-widest uppercase mb-1">Your Skin Profile</p>
        <p className="text-xs text-stone-300 mb-4">Pick either dry, oily, or combination skin, and/or any number of concerns.</p>
        <div className="flex flex-wrap gap-3">
          {SKIN_KEYWORDS.map(kw => (
            <button
              key={kw.id}
              onClick={() => toggleTag(kw.id)}
              className={`px-4 py-2 rounded-full text-sm border transition-all ${
                selectedTags.includes(kw.id)
                  ? 'bg-amber-700 text-white border-amber-700'
                  : 'bg-white text-stone-500 border-stone-200 hover:border-amber-300'
              }`}
            >
              {kw.label}
            </button>
          ))}
        </div>

        <button
          onClick={fetchRatings}
          disabled={selectedTags.length === 0 || loading}
          className="mt-6 w-full py-3 rounded-xl bg-amber-700 text-white text-sm tracking-wide disabled:opacity-30 hover:bg-amber-800 transition-all"
        >
          {loading ? 'Computing...' : 'Get Your Best Products →'}
        </button>

        {error && (
          <p className="mt-4 text-sm text-red-600 text-center">{error}</p>
        )}
      </div>

      {/* results */}
      {results && (
        <div className="max-w-lg w-full">
          <p className="text-xs text-stone-400 tracking-widest uppercase mb-4">
            Ranked by Bayes · click to expand distribution
          </p>
          {results.slice(0, visibleCount).map((r, i) => (
            <ProductCard key={r.product_id} product={r} rank={i + 1} />
          ))}

          {visibleCount < results.length && (
            <button
              onClick={() => setVisibleCount(c => c + PAGE_SIZE)}
              className="w-full py-3 rounded-xl bg-white text-amber-700 text-sm tracking-wide border border-stone-200 hover:border-amber-300 transition-all"
            >
              Show {Math.min(PAGE_SIZE, results.length - visibleCount)} more
            </button>
          )}

          <p className="text-stone-300 text-xs mt-4 text-center">
            Showing {Math.min(visibleCount, results.length)} of {results.length} products
            {visibleCount > PAGE_SIZE && (
              <>
                {' · '}
                <button
                  onClick={() => setVisibleCount(PAGE_SIZE)}
                  className="underline hover:text-amber-700 transition-all"
                >
                  collapse
                </button>
              </>
            )}
          </p>
        </div>
      )}
    </main>
  )
}