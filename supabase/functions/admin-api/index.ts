// @ts-ignore
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

declare const Deno: any;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-password",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const adminPassword = Deno.env.get("ADMIN_PASSWORD");
  const providedPassword = req.headers.get("x-admin-password");

  if (!adminPassword || providedPassword !== adminPassword) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  const url = new URL(req.url);
  const table = url.searchParams.get("table");
  const action = url.searchParams.get("action");
  const id = url.searchParams.get("id");

  const parseStoragePath = (value: unknown) => {
    if (typeof value !== "string") throw new Error("Missing storage path");

    const normalized = value.trim().replace(/^\/+/, "");
    if (!normalized) throw new Error("Missing storage path");
    if (normalized.includes("..")) throw new Error("Invalid storage path");

    return normalized;
  };

  try {
    if (!action) {
      return new Response(JSON.stringify({ error: "Missing action" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "create_signed_upload_url") {
      const body = await req.json();
      const path = parseStoragePath(body?.path);
      const { data, error } = await supabase.storage.from("media").createSignedUploadUrl(path);

      if (error) throw error;

      const { data: publicUrlData } = supabase.storage.from("media").getPublicUrl(path);

      return new Response(JSON.stringify({ ...data, path, publicUrl: publicUrlData.publicUrl }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "delete_file") {
      const body = await req.json();
      const path = parseStoragePath(body?.path);
      const { error } = await supabase.storage.from("media").remove([path]);

      if (error) throw error;

      return new Response(JSON.stringify({ success: true, path }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!table) {
      return new Response(JSON.stringify({ error: "Missing table" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const allowedTables = ["packages", "testimonials", "gallery_items", "client_portals", "site_assets", "enquiries"];
    if (!allowedTables.includes(table)) {
      return new Response(JSON.stringify({ error: "Invalid table" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let result;

    switch (action) {
      case "list": {
        const { data, error } = await supabase
          .from(table)
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;
        result = data;
        break;
      }
      case "get": {
        if (!id) throw new Error("Missing id");
        const { data, error } = await supabase.from(table).select("*").eq("id", id).single();
        if (error) throw error;
        result = data;
        break;
      }
      case "create": {
        const body = await req.json();
        const { data, error } = await supabase.from(table).insert(body).select().single();
        if (error) throw error;
        result = data;
        break;
      }
      case "update": {
        if (!id) throw new Error("Missing id");
        const body = await req.json();
        const { data, error } = await supabase.from(table).update(body).eq("id", id).select().single();
        if (error) throw error;
        result = data;
        break;
      }
      case "delete": {
        if (!id) throw new Error("Missing id");
        const { error } = await supabase.from(table).delete().eq("id", id);
        if (error) throw error;
        result = { success: true };
        break;
      }
      default:
        throw new Error("Invalid action");
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
