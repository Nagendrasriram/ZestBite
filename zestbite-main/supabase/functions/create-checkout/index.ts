import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-CHECKOUT] ${step}${detailsStr}`);
};

function validateLineItems(items: unknown): boolean {
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) return false;
  return items.every((item: any) => {
    if (!item?.price_data || !item?.quantity) return false;
    if (typeof item.quantity !== "number" || item.quantity < 1 || item.quantity > 100) return false;
    const pd = item.price_data;
    if (pd.currency !== "inr") return false;
    if (typeof pd.unit_amount !== "number" || pd.unit_amount < 1 || pd.unit_amount > 1000000000) return false;
    if (!pd.product_data?.name || typeof pd.product_data.name !== "string" || pd.product_data.name.length > 200) return false;
    return true;
  });
}

serve(async (req) => {
  // corsHeaders already defined at top level

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

    const body = await req.json();
    const { line_items, order_details, success_url, cancel_url } = body;

    // Validate line_items
    if (!validateLineItems(line_items)) {
      throw new Error("Invalid line_items format");
    }

    // Validate order_details
    if (order_details) {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (order_details.order_id && !uuidRegex.test(order_details.order_id)) {
        throw new Error("Invalid order_id format");
      }
      if (order_details.restaurant_name && (typeof order_details.restaurant_name !== "string" || order_details.restaurant_name.length > 200)) {
        throw new Error("Invalid restaurant_name");
      }
    }

    const origin = req.headers.get("origin") || "https://zestbite.lovable.app";
    const finalSuccessUrl = success_url || `${origin}/order-confirmation/{CHECKOUT_SESSION_ID}`;
    const finalCancelUrl = cancel_url || `${origin}/checkout`;

    logStep("Request validated", { itemCount: line_items.length });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
      line_items: line_items,
      mode: "payment",
      success_url: finalSuccessUrl,
      cancel_url: finalCancelUrl,
      metadata: {
        user_id: user.id,
        order_details: JSON.stringify(order_details || {}),
      },
    });

    logStep("Checkout session created", { sessionId: session.id });

    return new Response(JSON.stringify({ url: session.url, sessionId: session.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
