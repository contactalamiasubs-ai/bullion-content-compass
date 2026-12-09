export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      bullion_checks: {
        Row: {
          created_at: string
          customer_number: string | null
          email: string
          id: string
          name: string
          serial: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_number?: string | null
          email: string
          id?: string
          name: string
          serial: string
        }
        Update: {
          created_at?: string
          customer_number?: string | null
          email?: string
          id?: string
          name?: string
          serial?: string
        }
        Relationships: []
      }
      bullion_serials: {
        Row: {
          active: boolean
          created_at: string
          id: string
          name_ar: string
          name_en: string
          purity: string
          serial: string
          specifications_ar: string
          specifications_en: string
          weight_grams: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          id?: string
          name_ar?: string
          name_en?: string
          purity?: string
          serial: string
          specifications_ar?: string
          specifications_en?: string
          weight_grams?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          id?: string
          name_ar?: string
          name_en?: string
          purity?: string
          serial?: string
          specifications_ar?: string
          specifications_en?: string
          weight_grams?: number
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      customer_activity: {
        Row: {
          created_at: string
          event: string
          id: string
          product_id: string | null
          quantity: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event: string
          id?: string
          product_id?: string | null
          quantity?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          event?: string
          id?: string
          product_id?: string | null
          quantity?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_activity_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_activity_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_shopping: {
        Row: {
          cart: NonNullable<Json>
          favorites: string[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cart?: NonNullable<Json>
          favorites?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          cart?: NonNullable<Json>
          favorites?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_shopping_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      dashboard_access: {
        Row: {
          permissions: string[]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          permissions?: string[]
          user_id: string
        }
        Update: {
          permissions?: string[]
          user_id?: string
        }
        Relationships: []
      }
      google_login_config: {
        Row: {
          client_id: string
          client_secret: string
          enabled: boolean
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_id?: string
          client_secret?: string
          enabled?: boolean
          id?: number
          updated_at?: string
        }
        Update: {
          client_id?: string
          client_secret?: string
          enabled?: boolean
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      metal_prices: {
        Row: {
          buy: number
          id: string
          name_ar: string
          name_en: string
          sell: number
          sort: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          buy?: number
          id?: string
          name_ar: string
          name_en: string
          sell?: number
          sort?: number
          updated_at?: string
        }
        Update: {
          buy?: number
          id?: string
          name_ar?: string
          name_en?: string
          sell?: number
          sort?: number
          updated_at?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          body_ar: string | null
          body_en: string | null
          created_at: string
          excerpt_ar: string | null
          excerpt_en: string | null
          id: string
          image_alt_ar: string
          image_alt_en: string
          image_url: string | null
          kind: string
          publish_at: string | null
          published: boolean
          slug: string
          title_ar: string
          title_en: string
        }
        ComputedFields: never
        Insert: {
          body_ar?: string | null
          body_en?: string | null
          created_at?: string
          excerpt_ar?: string | null
          excerpt_en?: string | null
          id?: string
          image_alt_ar?: string
          image_alt_en?: string
          image_url?: string | null
          kind?: string
          publish_at?: string | null
          published?: boolean
          slug: string
          title_ar: string
          title_en: string
        }
        Update: {
          body_ar?: string | null
          body_en?: string | null
          created_at?: string
          excerpt_ar?: string | null
          excerpt_en?: string | null
          id?: string
          image_alt_ar?: string
          image_alt_en?: string
          image_url?: string | null
          kind?: string
          publish_at?: string | null
          published?: boolean
          slug?: string
          title_ar?: string
          title_en?: string
        }
        Relationships: []
      }
      price_api_config: {
        Row: {
          api_key: string
          checked_at: string | null
          daily_request_limit: number | null
          id: number
          last_error: string | null
          requests_used: number
          status: string
          updated_at: string
          usage_day: string | null
        }
        ComputedFields: never
        Insert: {
          api_key?: string
          checked_at?: string | null
          daily_request_limit?: number | null
          id?: number
          last_error?: string | null
          requests_used?: number
          status?: string
          updated_at?: string
          usage_day?: string | null
        }
        Update: {
          api_key?: string
          checked_at?: string | null
          daily_request_limit?: number | null
          id?: number
          last_error?: string | null
          requests_used?: number
          status?: string
          updated_at?: string
          usage_day?: string | null
        }
        Relationships: []
      }
      price_history: {
        Row: {
          day: string
          egp: number
          id: string
          usd: number
        }
        ComputedFields: never
        Insert: {
          day: string
          egp: number
          id?: string
          usd: number
        }
        Update: {
          day?: string
          egp?: number
          id?: string
          usd?: number
        }
        Relationships: []
      }
      price_updates: {
        Row: {
          created_by: string
          gold_source_at: string
          gold_source_url: string
          gold_usd: number
          id: string
          model: string
          response_id: string
          silver_source_at: string
          silver_source_url: string
          silver_usd: number
          source_payload: NonNullable<Json>
          summary_ar: string
          summary_en: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          created_by: string
          gold_source_at: string
          gold_source_url: string
          gold_usd: number
          id?: string
          model: string
          response_id: string
          silver_source_at: string
          silver_source_url: string
          silver_usd: number
          source_payload: NonNullable<Json>
          summary_ar: string
          summary_en: string
          verified_at?: string
        }
        Update: {
          created_by?: string
          gold_source_at?: string
          gold_source_url?: string
          gold_usd?: number
          id?: string
          model?: string
          response_id?: string
          silver_source_at?: string
          silver_source_url?: string
          silver_usd?: number
          source_payload?: NonNullable<Json>
          summary_ar?: string
          summary_en?: string
          verified_at?: string
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          group_id: string
          id: string
          name_ar: string
          name_en: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          group_id: string
          id?: string
          name_ar: string
          name_en?: string
          sort?: number
        }
        Update: {
          group_id?: string
          id?: string
          name_ar?: string
          name_en?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "product_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      product_groups: {
        Row: {
          id: string
          name_ar: string
          name_en: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          name_ar: string
          name_en?: string
          sort?: number
        }
        Update: {
          id?: string
          name_ar?: string
          name_en?: string
          sort?: number
        }
        Relationships: []
      }
      products: {
        Row: {
          active: boolean
          availability: string
          category_id: string | null
          created_at: string
          description_ar: string | null
          description_en: string | null
          gram_pricing: boolean
          id: string
          image_url: string | null
          karat: number | null
          making_charge: number
          name_ar: string
          name_en: string
          price: number | null
          pricing_metal: string
          sort: number
          weight_grams: number | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          availability?: string
          category_id?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          gram_pricing?: boolean
          id?: string
          image_url?: string | null
          karat?: number | null
          making_charge?: number
          name_ar: string
          name_en: string
          price?: number | null
          pricing_metal?: string
          sort?: number
          weight_grams?: number | null
        }
        Update: {
          active?: boolean
          availability?: string
          category_id?: string | null
          created_at?: string
          description_ar?: string | null
          description_en?: string | null
          gram_pricing?: boolean
          id?: string
          image_url?: string | null
          karat?: number | null
          making_charge?: number
          name_ar?: string
          name_en?: string
          price?: number | null
          pricing_metal?: string
          sort?: number
          weight_grams?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string
          email: string
          id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          email?: string
          id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      sections: {
        Row: {
          body_ar: string | null
          body_en: string | null
          image_url: string | null
          key: string
          title_ar: string | null
          title_en: string | null
        }
        ComputedFields: never
        Insert: {
          body_ar?: string | null
          body_en?: string | null
          image_url?: string | null
          key: string
          title_ar?: string | null
          title_en?: string | null
        }
        Update: {
          body_ar?: string | null
          body_en?: string | null
          image_url?: string | null
          key?: string
          title_ar?: string | null
          title_en?: string | null
        }
        Relationships: []
      }
      seo_audits: {
        Row: {
          checked_at: string
          path: string
          report: NonNullable<Json>
          score: number | null
        }
        ComputedFields: never
        Insert: {
          checked_at?: string
          path: string
          report?: NonNullable<Json>
          score?: number | null
        }
        Update: {
          checked_at?: string
          path?: string
          report?: NonNullable<Json>
          score?: number | null
        }
        Relationships: []
      }
      seo_config: {
        Row: {
          bing_verification: string
          google_verification: string
          id: number
          measurement_id: string
        }
        ComputedFields: never
        Insert: {
          bing_verification?: string
          google_verification?: string
          id?: number
          measurement_id?: string
        }
        Update: {
          bing_verification?: string
          google_verification?: string
          id?: number
          measurement_id?: string
        }
        Relationships: []
      }
      seo_images: {
        Row: {
          alt_ar: string
          alt_en: string
          decorative: boolean
          id: string
          optimized_url: string
          url: string
        }
        ComputedFields: never
        Insert: {
          alt_ar?: string
          alt_en?: string
          decorative?: boolean
          id?: string
          optimized_url?: string
          url: string
        }
        Update: {
          alt_ar?: string
          alt_en?: string
          decorative?: boolean
          id?: string
          optimized_url?: string
          url?: string
        }
        Relationships: []
      }
      seo_keywords: {
        Row: {
          category: string
          id: string
          keyword_ar: string
          keyword_en: string
          page_path: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          id?: string
          keyword_ar?: string
          keyword_en?: string
          page_path?: string
        }
        Update: {
          category?: string
          id?: string
          keyword_ar?: string
          keyword_en?: string
          page_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_keywords_page_path_fkey"
            columns: ["page_path"]
            isOneToOne: false
            referencedRelation: "seo_pages"
            referencedColumns: ["path"]
          },
        ]
      }
      seo_pages: {
        Row: {
          canonical_url: string
          description_ar: string
          description_en: string
          entity_id: string | null
          entity_type: string
          focus_keyword_ar: string
          focus_keyword_en: string
          image_url: string
          og_description_ar: string
          og_description_en: string
          og_title_ar: string
          og_title_en: string
          path: string
          robots: string
          secondary_keywords_ar: string
          secondary_keywords_en: string
          title_ar: string
          title_en: string
          twitter_card: string
          twitter_description_ar: string
          twitter_description_en: string
          twitter_title_ar: string
          twitter_title_en: string
          updated_at: string
          url_slug: string
        }
        ComputedFields: never
        Insert: {
          canonical_url?: string
          description_ar?: string
          description_en?: string
          entity_id?: string | null
          entity_type?: string
          focus_keyword_ar?: string
          focus_keyword_en?: string
          image_url?: string
          og_description_ar?: string
          og_description_en?: string
          og_title_ar?: string
          og_title_en?: string
          path: string
          robots?: string
          secondary_keywords_ar?: string
          secondary_keywords_en?: string
          title_ar?: string
          title_en?: string
          twitter_card?: string
          twitter_description_ar?: string
          twitter_description_en?: string
          twitter_title_ar?: string
          twitter_title_en?: string
          updated_at?: string
          url_slug?: string
        }
        Update: {
          canonical_url?: string
          description_ar?: string
          description_en?: string
          entity_id?: string | null
          entity_type?: string
          focus_keyword_ar?: string
          focus_keyword_en?: string
          image_url?: string
          og_description_ar?: string
          og_description_en?: string
          og_title_ar?: string
          og_title_en?: string
          path?: string
          robots?: string
          secondary_keywords_ar?: string
          secondary_keywords_en?: string
          title_ar?: string
          title_en?: string
          twitter_card?: string
          twitter_description_ar?: string
          twitter_description_en?: string
          twitter_title_ar?: string
          twitter_title_en?: string
          updated_at?: string
          url_slug?: string
        }
        Relationships: []
      }
      seo_redirects: {
        Row: {
          active: boolean
          created_at: string
          source_path: string
          target_path: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          source_path: string
          target_path: string
        }
        Update: {
          active?: boolean
          created_at?: string
          source_path?: string
          target_path?: string
        }
        Relationships: []
      }
      seo_reports: {
        Row: {
          error: string
          provider: string
          refreshed_at: string | null
          selected_property: string
          snapshot: Json | null
        }
        ComputedFields: never
        Insert: {
          error?: string
          provider: string
          refreshed_at?: string | null
          selected_property?: string
          snapshot?: Json | null
        }
        Update: {
          error?: string
          provider?: string
          refreshed_at?: string | null
          selected_property?: string
          snapshot?: Json | null
        }
        Relationships: []
      }
      seo_sync_state: {
        Row: {
          blocked: boolean
          id: number
          retry_at: string | null
          sitemap_hash: string
          sitemap_status: Json | null
          submitted_at: string | null
        }
        ComputedFields: never
        Insert: {
          blocked?: boolean
          id?: number
          retry_at?: string | null
          sitemap_hash?: string
          sitemap_status?: Json | null
          submitted_at?: string | null
        }
        Update: {
          blocked?: boolean
          id?: number
          retry_at?: string | null
          sitemap_hash?: string
          sitemap_status?: Json | null
          submitted_at?: string | null
        }
        Relationships: []
      }
      services: {
        Row: {
          body_ar: string | null
          body_en: string | null
          id: string
          image_url: string | null
          sort: number
          title_ar: string
          title_en: string
        }
        ComputedFields: never
        Insert: {
          body_ar?: string | null
          body_en?: string | null
          id?: string
          image_url?: string | null
          sort?: number
          title_ar: string
          title_en: string
        }
        Update: {
          body_ar?: string | null
          body_en?: string | null
          id?: string
          image_url?: string | null
          sort?: number
          title_ar?: string
          title_en?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          address_ar: string | null
          address_en: string | null
          app_link: string | null
          contact_channels: string
          email: string | null
          facebook: string | null
          gold_gram_18: number | null
          gold_gram_21: number | null
          gold_gram_24: number | null
          gold_source_url: string
          gold_usd: number
          id: number
          instagram: string | null
          login_background_url: string | null
          login_logo_url: string | null
          logo_url: string | null
          phone: string | null
          popup_button_ar: string | null
          popup_button_en: string | null
          popup_enabled: boolean
          popup_link: string | null
          popup_title_ar: string | null
          popup_title_en: string | null
          price_source_enabled: boolean
          serial_bg_enabled: boolean
          serial_bg_image: string | null
          serial_bg_speed: number
          serial_bg_style: string
          service_phone: string | null
          service_whatsapp: string | null
          silver_gram: number | null
          silver_source_url: string
          silver_usd: number
          site_name_ar: string
          site_name_en: string
          tiktok: string | null
          updated_at: string
          whatsapp_number: string
          x_url: string | null
          years_experience: number
          youtube: string | null
        }
        ComputedFields: never
        Insert: {
          address_ar?: string | null
          address_en?: string | null
          app_link?: string | null
          contact_channels?: string
          email?: string | null
          facebook?: string | null
          gold_gram_18?: number | null
          gold_gram_21?: number | null
          gold_gram_24?: number | null
          gold_source_url?: string
          gold_usd?: number
          id?: number
          instagram?: string | null
          login_background_url?: string | null
          login_logo_url?: string | null
          logo_url?: string | null
          phone?: string | null
          popup_button_ar?: string | null
          popup_button_en?: string | null
          popup_enabled?: boolean
          popup_link?: string | null
          popup_title_ar?: string | null
          popup_title_en?: string | null
          price_source_enabled?: boolean
          serial_bg_enabled?: boolean
          serial_bg_image?: string | null
          serial_bg_speed?: number
          serial_bg_style?: string
          service_phone?: string | null
          service_whatsapp?: string | null
          silver_gram?: number | null
          silver_source_url?: string
          silver_usd?: number
          site_name_ar?: string
          site_name_en?: string
          tiktok?: string | null
          updated_at?: string
          whatsapp_number?: string
          x_url?: string | null
          years_experience?: number
          youtube?: string | null
        }
        Update: {
          address_ar?: string | null
          address_en?: string | null
          app_link?: string | null
          contact_channels?: string
          email?: string | null
          facebook?: string | null
          gold_gram_18?: number | null
          gold_gram_21?: number | null
          gold_gram_24?: number | null
          gold_source_url?: string
          gold_usd?: number
          id?: number
          instagram?: string | null
          login_background_url?: string | null
          login_logo_url?: string | null
          logo_url?: string | null
          phone?: string | null
          popup_button_ar?: string | null
          popup_button_en?: string | null
          popup_enabled?: boolean
          popup_link?: string | null
          popup_title_ar?: string | null
          popup_title_en?: string | null
          price_source_enabled?: boolean
          serial_bg_enabled?: boolean
          serial_bg_image?: string | null
          serial_bg_speed?: number
          serial_bg_style?: string
          service_phone?: string | null
          service_whatsapp?: string | null
          silver_gram?: number | null
          silver_source_url?: string
          silver_usd?: number
          site_name_ar?: string
          site_name_en?: string
          tiktok?: string | null
          updated_at?: string
          whatsapp_number?: string
          x_url?: string | null
          years_experience?: number
          youtube?: string | null
        }
        Relationships: []
      }
      slides: {
        Row: {
          active: boolean
          body_ar: string | null
          body_en: string | null
          button_ar: string | null
          button_en: string | null
          created_at: string
          id: string
          image_url: string | null
          link: string | null
          sort: number
          title_ar: string
          title_en: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          body_ar?: string | null
          body_en?: string | null
          button_ar?: string | null
          button_en?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          link?: string | null
          sort?: number
          title_ar?: string
          title_en?: string
        }
        Update: {
          active?: boolean
          body_ar?: string | null
          body_en?: string | null
          button_ar?: string | null
          button_en?: string | null
          created_at?: string
          id?: string
          image_url?: string | null
          link?: string | null
          sort?: number
          title_ar?: string
          title_en?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_verified_prices: {
        Args: { _update_id: string }
        Returns: undefined
      }
      customer_shopping_action: {
        Args: {
          _action: string
          _guest?: Json
          _product_id?: string
          _quantity?: number
        }
        Returns: Json
      }
      google_login_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          client_id: string
          enabled: boolean
          has_secret: boolean
          updated_at: string
        }[]
      }
      has_dashboard_permission: {
        Args: { _permission: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_public_seo_image: { Args: { _url: string }; Returns: boolean }
      is_published_media: { Args: { _url: string }; Returns: boolean }
      latest_verified_price: {
        Args: Record<PropertyKey, never>
        Returns: {
          gold_source_at: string
          gold_source_url: string
          gold_usd: number
          id: string
          silver_source_at: string
          silver_source_url: string
          silver_usd: number
          summary_ar: string
          summary_en: string
          verified_at: string
        }[]
      }
      lookup_bullion_serial: {
        Args: { _serial: string }
        Returns: {
          name_ar: string
          name_en: string
          purity: string
          serial: string
          specifications_ar: string
          specifications_en: string
          weight_grams: number
        }[]
      }
      price_api_key: { Args: Record<PropertyKey, never>; Returns: string }
      price_api_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          checked_at: string
          has_key: boolean
          last_error: string
          status: string
          updated_at: string
        }[]
      }
      price_api_usage: {
        Args: Record<PropertyKey, never>
        Returns: {
          daily_limit: number
          remaining: number
          resets_at: string
          used: number
        }[]
      }
      public_google_login: {
        Args: Record<PropertyKey, never>
        Returns: {
          client_id: string
          enabled: boolean
        }[]
      }
      public_seo_tags: {
        Args: Record<PropertyKey, never>
        Returns: {
          bing_verification: string
          google_verification: string
          measurement_id: string
        }[]
      }
      record_customer_view: {
        Args: { _product_id: string }
        Returns: undefined
      }
      record_price_api_check: {
        Args: { _error: string; _ok: boolean }
        Returns: undefined
      }
      reserve_price_api_requests: {
        Args: { _count: number }
        Returns: undefined
      }
      save_google_login: {
        Args: { _client_id: string; _client_secret: string; _enabled: boolean }
        Returns: undefined
      }
      save_price_api_key: { Args: { _api_key: string }; Returns: undefined }
      save_price_api_limit: { Args: { _limit?: number }; Returns: undefined }
      set_dashboard_access: {
        Args: { _admin: boolean; _permissions: string[]; _user_id: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
