import Stripe from "npm:stripe@^17";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!);

const PLANS = [
  {
    name: "GarageFlow Starter",
    lookup_key: "starter",
    monthly: { amount: 4900, currency: "gbp", interval: "month" },
    annual: { amount: 49000, currency: "gbp", interval: "year" },
  },
  {
    name: "GarageFlow Workshop",
    lookup_key: "workshop",
    monthly: { amount: 9900, currency: "gbp", interval: "month" },
    annual: { amount: 99000, currency: "gbp", interval: "year" },
  },
  {
    name: "GarageFlow Pro",
    lookup_key: "pro",
    monthly: { amount: 14900, currency: "gbp", interval: "month" },
    annual: { amount: 149000, currency: "gbp", interval: "year" },
  },
  {
    name: "GarageFlow Network",
    lookup_key: "network",
    monthly: { amount: 19900, currency: "gbp", interval: "month" },
    annual: null,
  },
];

interface CatalogResult {
  plan: string;
  monthly_price_id: string;
  annual_price_id: string | null;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  try {
    const results: CatalogResult[] = [];

    for (const plan of PLANS) {
      // Check if product already exists
      const existingProducts = await stripe.products.search({
        query: `metadata['lookup_key']:'${plan.lookup_key}'`,
        limit: 1,
      });

      let product: Stripe.Product;

      if (existingProducts.data.length > 0) {
        product = existingProducts.data[0];
      } else {
        product = await stripe.products.create({
          name: plan.name,
          metadata: { lookup_key: plan.lookup_key },
          statement_descriptor: plan.name.replace("GarageFlow ", "GF ").substring(0, 22),
        });
      }

      // Create or find monthly price
      const monthlyPrices = await stripe.prices.search({
        query: `product:'${product.id}' AND active:'true' AND type:'recurring' AND lookup_key:'${plan.lookup_key}_monthly'`,
        limit: 1,
      });

      let monthlyPriceId: string;
      if (monthlyPrices.data.length > 0) {
        monthlyPriceId = monthlyPrices.data[0].id;
      } else {
        const monthlyPrice = await stripe.prices.create({
          product: product.id,
          ...plan.monthly,
          lookup_key: `${plan.lookup_key}_monthly`,
        });
        monthlyPriceId = monthlyPrice.id;
      }

      // Create or find annual price
      let annualPriceId: string | null = null;
      if (plan.annual) {
        const annualPrices = await stripe.prices.search({
          query: `product:'${product.id}' AND active:'true' AND type:'recurring' AND lookup_key:'${plan.lookup_key}_annual'`,
          limit: 1,
        });

        if (annualPrices.data.length > 0) {
          annualPriceId = annualPrices.data[0].id;
        } else {
          const annualPrice = await stripe.prices.create({
            product: product.id,
            ...plan.annual,
            lookup_key: `${plan.lookup_key}_annual`,
          });
          annualPriceId = annualPrice.id;
        }
      }

      results.push({
        plan: plan.name,
        monthly_price_id: monthlyPriceId,
        annual_price_id: annualPriceId,
      });
    }

    return new Response(JSON.stringify({ success: true, results }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
