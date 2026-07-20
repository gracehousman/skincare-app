export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-stone-700">
      <p className="text-xs tracking-widest uppercase text-amber-700 mb-3">About SkinPredict</p>
      <h1 className="text-4xl font-serif text-stone-800 mb-4">Personalized skincare recommendations</h1>
      <p className="text-stone-600 leading-relaxed mb-8">
        SkinPredict estimates how likely you are to like a product based on your skin profile, rather than generic
        average ratings.
      </p>

      <section className="mb-8">
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Motivation</h2>
        <p className="leading-relaxed">
          Traditional product scores blend reviews from people with very different skin types and concerns. SkinPredict
          personalizes recommendations by estimating <strong>P(user likes product | user profile)</strong> so users can
          make better matched purchases.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Data and profile tags</h2>
        <p className="leading-relaxed mb-3">
          The project uses Sephora product and review data, with review text pre-tagged offline for skin type and
          concern signals.
        </p>
        <p className="leading-relaxed">
          Users can combine tags like Dry, Oily, Combination, Sensitive, Acne, Anti-Aging, Dark Spots, and
          Brightening to build a profile for ranking products.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Modeling approach</h2>
        <p className="leading-relaxed mb-3">
          SkinPredict compares two probability-based estimators:
        </p>
        <p className="leading-relaxed mb-2">
          <strong>1. Beta posterior:</strong> Uses exact profile matches and models recommendation probability with a
          Beta distribution, exposing both estimate and uncertainty.
        </p>
        <p className="leading-relaxed">
          <strong>2. Naive Bayes:</strong> Estimates <strong>P(Like | Tags)</strong> with Laplace smoothing and uses
          all reviews, which helps when exact profile matches are sparse.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Results and interpretation</h2>
        <p className="leading-relaxed">
          Across the analyzed products, Beta and Naive Bayes estimates are often similar, while product rankings still
          shift by user profile, showing meaningful personalization. The app also highlights when the two estimators
          diverge and explains likely causes.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Limitations</h2>
        <p className="leading-relaxed">
          Current keyword tagging is simple and can misclassify context, and the proof of concept is currently scoped
          to a subset of highly reviewed products.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Future work</h2>
        <p className="leading-relaxed">
          Planned improvements include broader product coverage, better review tagging quality, and personalization that
          adapts from user feedback over time.
        </p>
      </section>
    </main>
  );
}
