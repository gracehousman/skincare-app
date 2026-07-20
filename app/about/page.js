export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-stone-700">
      <p className="text-xs tracking-widest uppercase text-amber-800 mb-3">About SkinPredict</p>
      <h1 className="text-4xl font-serif text-stone-750 mb-4">Personalized skincare recommendations</h1>
      <p className="text-stone-600 leading-relaxed mb-8">
        SkinPredict is a data-driven skincare recommendation system that estimates the probability that a user will
        like a skincare product based on their skincare profile, rather than relying on generic review scores.
      </p>
      <p className="text-stone-600 leading-relaxed mb-8">
        It ranks products using a Naive Bayes estimate of the probability that a user will recommend a product given 
        their skincare profile. It also visualizes the corresponding Beta posterior based on reviewers with matching profiles.
      </p>

      <section className="mb-8">
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Motivation</h2>
        <p className="leading-relaxed">
          Traditional skincare ratings average together reviews from people with completely different skin types and
          concerns. A product that works well for someone with oily skin may perform poorly for someone with dry or
          sensitive skin, yet both contribute equally to an overall rating.
        </p>
        <p className="leading-relaxed">
          The goal is to help users purchase products that better match their skin, reducing wasted purchases and unnecessary consumption.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-serif text-stone-800 mb-3">How to use</h2>
        <p className="leading-relaxed mb-3">
          Users build a skincare profile by selecting any combination of tags:
          Skin type - Normal, Oily, Dry, Combination, Sensitive; Skin concern - Acne, Anti-aging, Dark spots, Brightening.
        </p>
        <p className="leading-relaxed">
          Each review in the dataset is tagged using keyword matching so that reviews mentioning these characteristics can be compared against 
          a user&apos;s profile.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Data and profile tags</h2>
        <p className="leading-relaxed mb-3">
          This project personalizes product recommendations by estimating{" "}
          <strong>P(user likes product | user&apos;s skincare profile)</strong>.
        </p>
        <p className="leading-relaxed">
          The source dataset contains 8,000+ Sephora skincare products, metadata, user review text, and recommendation labels.
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-2xl font-serif text-stone-800 mb-3">Modeling approach</h2>
        <p className="leading-relaxed mb-2">
          The first model uses a Beta distribution to estimate the recommendation probability among reviewers whose
          skincare profiles match the user&apos;s selected tags.
        </p>
        <p className="leading-relaxed mb-2">
          The application displays the Beta distribution (canvas plot), posterior mean, and distribution width. 
          A narrow distribution indicates that the recommendation probability is estimated with high confidence, while 
          a wide distribution shows greater uncertainty. This provides users with more information than a single probability 
          estimate by conveying both the recommendation probability and the confidence in that estimate.
        </p>
        <p className="leading-relaxed">
          The second recommendation probability is computed using a binary Naive Bayes classifier. The goal is to
          estimate <strong>P(Like | Tags)</strong>.
        </p>
        <p className="leading-relaxed">
          Unlike the Beta model, Naive Bayes uses all reviews, making it more accurate when exact profile matches are rare. 
          However, it does assume that the tags are conditionally independent. Products are ranked by the Bayes estimate.
        </p>
      </section>
    </main>
  );
}
