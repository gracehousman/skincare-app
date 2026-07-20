export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-stone-700 space-y-10">
      <div className="space-y-4">
        <p className="text-4xl tracking-widest uppercase text-amber-700">About SkinPredict</p>
        <h1 className="text-2xl font-serif text-stone-800">Personalized skincare recommendations</h1>
        <div className="space-y-3 text-stone-600 leading-relaxed">
          <p>
            SkinPredict is a data-driven skincare recommendation system that estimates the probability that a user will
            like a skincare product based on their skincare profile, rather than relying on generic review scores.
          </p>
          <p>
            It ranks products using a Naive Bayes estimate of the probability that a user will recommend a product given
            their skincare profile. It also visualizes the corresponding Beta posterior based on reviewers with matching profiles.
          </p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-2xl font-serif text-stone-800">Motivation</h2>
        <div className="space-y-3 leading-relaxed">
          <p>
            Traditional skincare ratings average together reviews from people with completely different skin types and
            concerns. A product that works well for someone with oily skin may perform poorly for someone with dry or
            sensitive skin, yet both contribute equally to an overall rating.
          </p>
          <p>
            The goal is to help users purchase products that better match their skin, reducing wasted purchases and unnecessary consumption.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-serif text-stone-800">How to use</h2>
        <div className="space-y-3 leading-relaxed">
          <p>
            Users build a skincare profile by selecting any combination of tags:
            Skin type - Normal, Oily, Dry, Combination, Sensitive; Skin concern - Acne, Anti-aging, Dark spots, Brightening.
          </p>
          <p>
            Each review in the dataset is tagged using keyword matching so that reviews mentioning these characteristics can be compared against
            a user&apos;s profile.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-serif text-stone-800">Data and profile tags</h2>
        <div className="space-y-3 leading-relaxed">
          <p>
            This project personalizes product recommendations by estimating{" "}
            <strong>P(user likes product | user&apos;s skincare profile)</strong>.
          </p>
          <p>
            The source dataset contains 8,000+ Sephora skincare products, metadata, user review text, and recommendation labels.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-serif text-stone-800">Modeling approach</h2>
        <div className="space-y-3 leading-relaxed">
          <p>
            The first model uses a Beta distribution to estimate the recommendation probability among reviewers whose
            skincare profiles match the user&apos;s selected tags.
          </p>
          <p>
            The application displays the Beta distribution (canvas plot), posterior mean, and distribution width.
            A narrow distribution indicates that the recommendation probability is estimated with high confidence, while
            a wide distribution shows greater uncertainty. This provides users with more information than a single probability
            estimate by conveying both the recommendation probability and the confidence in that estimate.
          </p>
          <p>
            The second recommendation probability is computed using a binary Naive Bayes classifier. The goal is to
            estimate <strong>P(Like | Tags)</strong>.
          </p>
          <p>
            Unlike the Beta model, Naive Bayes uses all reviews, making it more accurate when exact profile matches are rare.
            However, it does assume that the tags are conditionally independent. Products are ranked by the Bayes estimate.
          </p>
        </div>
      </section>
    </main>
  );
}
