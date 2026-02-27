import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  const url = new URL(req.url);

  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  if (req.method === "OPTIONS") {
    return new Response("ok", { status: 200, headers: corsHeaders });
  }

  // Match POST /signup (your frontend calls .../make-server-8457b97f/signup)
  if (req.method === "POST" && url.pathname.endsWith("/signup")) {
    try {
      const { email, password, name, age, occupation, income } = await req.json();

      if (!email || !password) {
        return new Response(
          JSON.stringify({ error: "Email and password required" }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }

      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const supabase = createClient(supabaseUrl, serviceRoleKey);

      // 1) Create auth user
      const { data: signUpData, error: signUpError } =
        await supabase.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { name, age, occupation, income },
        });

      if (signUpError || !signUpData.user) {
        return new Response(
          JSON.stringify({ error: signUpError?.message ?? "Signup failed" }),
          {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }

      const userId = signUpData.user.id;

      // 2) Optional: store extra data in profiles table
      const { error: profileError } = await supabase
        .from("profiles")
        .insert({
          id: userId,
          name,
          age: age ? Number(age) : null,
          occupation,
          income: income ? Number(income) : null,
        });

      if (profileError) {
        console.warn("Profile insert error:", profileError.message);
      }

      return new Response(JSON.stringify({ success: true, userId }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch (err) {
      console.error("Signup function error:", err);
      return new Response(
        JSON.stringify({ error: "Internal server error" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }
  }

  return new Response(JSON.stringify({ error: "Not found" }), {
    status: 404,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
