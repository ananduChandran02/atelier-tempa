import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useSiteAssets = () => {
  return useQuery({
    queryKey: ["site_assets"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_assets").select("*");
      if (error) throw error;
      return data;
    },
  });
};
