export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-stone-700">
      <p className="text-xs tracking-widest uppercase text-amber-700 mb-3">About SkinPredict</p>
      <h1 className="text-4xl font-serif text-stone-800 mb-4">Personalized skincare recommendations</h1>
      <p className="text-stone-600 leading-relaxed mb-8">
        SkinPredict is a data-driven skincare recommendation system that estimates the probability that a user will
        like a skincare product based on their skincare profile, rather than relying on generic review scores.
      </p>

      <section className="mb-8">
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Motivation</h2>
        <p className="leading-relaxed">
          Traditional skincare ratings average together reviews from people with completely different skin types and
          concerns. A product that works well for someone with oily skin may perform poorly for someone with dry or
          sensitive skin, yet both contribute equally to an overall rating.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Data and profile tags</h2>
        <p className="leading-relaxed mb-3">
          This project personalizes product recommendations by estimating{" "}
          <strong>P(user likes product | user&apos;s skincare profile)</strong>.
        </p>
        <p className="leading-relaxed">
          The source dataset contains 8,000+ Sephora skincare products, product metadata, user review text,
          recommendation labels, and thousands of customer reviews.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Modeling approach</h2>
        <p className="leading-relaxed mb-2">
          The first model uses a Beta distribution to estimate the recommendation probability among reviewers whose
          skincare profiles match the user&apos;s selected tags.
        </p>
        <p className="leading-relaxed">
          The second recommendation probability is computed using a binary Naive Bayes classifier. The goal is to
          estimate <strong>P(Like | Tags)</strong>.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Results and interpretation</h2>
        <p className="leading-relaxed">
          Across most products, the Beta posterior mean and Naive Bayes posterior probability were similar, suggesting
          that the conditional independence assumption has relatively little effect on the recommendation estimates for
          the products analyzed.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Limitations</h2>
        <p className="leading-relaxed">
          Current keyword tagging is relatively simple. For example, a review stating{" "}
          <em>&quot;This product made my skin sensitive&quot;</em> would still be tagged as a review from someone with
          sensitive skin.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Future work</h2>
        <p className="leading-relaxed">
          Expand to all Sephora products, improve review tagging, and personalize recommendations using user feedback
          over time.
        </p>
      </section>
    </main>
  );
}
