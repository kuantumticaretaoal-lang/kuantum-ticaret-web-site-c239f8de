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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      abandoned_cart_reminders: {
        Row: {
          cart_snapshot: Json | null
          created_at: string | null
          email_sent: boolean | null
          id: string
          sent_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cart_snapshot?: Json | null
          created_at?: string | null
          email_sent?: boolean | null
          id?: string
          sent_at?: string | null
          user_id: string
        }
        Update: {
          cart_snapshot?: Json | null
          created_at?: string | null
          email_sent?: boolean | null
          id?: string
          sent_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      about_us: {
        Row: {
          content: string | null
          id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          id?: string
          updated_at?: string | null
        }
        Update: {
          content?: string | null
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      active_sessions: {
        Row: {
          created_at: string | null
          device_id: string | null
          id: string
          ip_address: string | null
          last_active_at: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          device_id?: string | null
          id?: string
          ip_address?: string | null
          last_active_at?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          device_id?: string | null
          id?: string
          ip_address?: string | null
          last_active_at?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      admin_action_verifications: {
        Row: {
          action_type: string
          code_hash: string
          created_at: string
          email: string
          expires_at: string
          id: string
          target_id: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          action_type: string
          code_hash: string
          created_at?: string
          email: string
          expires_at: string
          id?: string
          target_id: string
          used_at?: string | null
        }
        Update: {
          action_type?: string
          code_hash?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          target_id?: string
          used_at?: string | null
        }
        Relationships: []
      }
      admin_activity_logs: {
        Row: {
          action_description: string
          action_type: string
          admin_id: string
          created_at: string
          id: string
          metadata: Json | null
          target_id: string | null
          target_table: string | null
        }
        ComputedFields: never
        Insert: {
          action_description: string
          action_type: string
          admin_id: string
          created_at?: string
          id?: string
          metadata?: Json | null
          target_id?: string | null
          target_table?: string | null
        }
        Update: {
          action_description?: string
          action_type?: string
          admin_id?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          target_id?: string | null
          target_table?: string | null
        }
        Relationships: []
      }
      admin_visibility_settings: {
        Row: {
          id: string
          setting_key: string
          updated_at: string | null
          visible: boolean | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          setting_key: string
          updated_at?: string | null
          visible?: boolean | null
        }
        Update: {
          id?: string
          setting_key?: string
          updated_at?: string | null
          visible?: boolean | null
        }
        Relationships: []
      }
      backup_codes: {
        Row: {
          code: string
          created_at: string | null
          id: string
          used: boolean | null
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          id?: string
          used?: boolean | null
          used_at?: string | null
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string | null
          id?: string
          used?: boolean | null
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      banner_dismissals: {
        Row: {
          banner_id: string | null
          device_id: string | null
          dismissed_at: string | null
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          banner_id?: string | null
          device_id?: string | null
          dismissed_at?: string | null
          id?: string
          user_id?: string | null
        }
        Update: {
          banner_id?: string | null
          device_id?: string | null
          dismissed_at?: string | null
          id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "banner_dismissals_banner_id_fkey"
            columns: ["banner_id"]
            isOneToOne: false
            referencedRelation: "campaign_banners"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          content: string
          cover_image_url: string
          created_at: string
          excerpt: string
          id: string
          is_published: boolean
          meta_description: string
          meta_title: string
          published_at: string | null
          slug: string
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          cover_image_url?: string
          created_at?: string
          excerpt?: string
          id?: string
          is_published?: boolean
          meta_description?: string
          meta_title?: string
          published_at?: string | null
          slug: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          cover_image_url?: string
          created_at?: string
          excerpt?: string
          id?: string
          is_published?: boolean
          meta_description?: string
          meta_title?: string
          published_at?: string | null
          slug?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      campaign_banners: {
        Row: {
          background_color: string | null
          background_image_url: string | null
          countdown_end: string | null
          created_at: string | null
          description: string | null
          hide_days_after_close: number | null
          id: string
          is_active: boolean | null
          is_dismissible: boolean | null
          link_url: string | null
          priority: number | null
          scroll_speed: number | null
          scrolling_text: string | null
          show_countdown: boolean | null
          show_on_all_pages: boolean | null
          show_on_homepage: boolean | null
          show_on_products: boolean | null
          target_all_users: boolean | null
          target_cart_users: boolean | null
          target_new_users: boolean | null
          target_premium_users: boolean | null
          text_color: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          background_color?: string | null
          background_image_url?: string | null
          countdown_end?: string | null
          created_at?: string | null
          description?: string | null
          hide_days_after_close?: number | null
          id?: string
          is_active?: boolean | null
          is_dismissible?: boolean | null
          link_url?: string | null
          priority?: number | null
          scroll_speed?: number | null
          scrolling_text?: string | null
          show_countdown?: boolean | null
          show_on_all_pages?: boolean | null
          show_on_homepage?: boolean | null
          show_on_products?: boolean | null
          target_all_users?: boolean | null
          target_cart_users?: boolean | null
          target_new_users?: boolean | null
          target_premium_users?: boolean | null
          text_color?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          background_color?: string | null
          background_image_url?: string | null
          countdown_end?: string | null
          created_at?: string | null
          description?: string | null
          hide_days_after_close?: number | null
          id?: string
          is_active?: boolean | null
          is_dismissible?: boolean | null
          link_url?: string | null
          priority?: number | null
          scroll_speed?: number | null
          scrolling_text?: string | null
          show_countdown?: boolean | null
          show_on_all_pages?: boolean | null
          show_on_homepage?: boolean | null
          show_on_products?: boolean | null
          target_all_users?: boolean | null
          target_cart_users?: boolean | null
          target_new_users?: boolean | null
          target_premium_users?: boolean | null
          text_color?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      cart: {
        Row: {
          bracelet_cord_color: string | null
          created_at: string
          custom_name: string | null
          custom_photo_url: string | null
          id: string
          product_id: string
          quantity: number
          selected_ornaments: Json | null
          selected_size: string | null
          session_id: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          bracelet_cord_color?: string | null
          created_at?: string
          custom_name?: string | null
          custom_photo_url?: string | null
          id?: string
          product_id: string
          quantity?: number
          selected_ornaments?: Json | null
          selected_size?: string | null
          session_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          bracelet_cord_color?: string | null
          created_at?: string
          custom_name?: string | null
          custom_photo_url?: string | null
          id?: string
          product_id?: string
          quantity?: number
          selected_ornaments?: Json | null
          selected_size?: string | null
          session_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cart_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          name: string
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          sort_order?: number | null
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          sort_order?: number | null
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
          replied: boolean | null
          replied_at: string | null
          reply_message: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          phone?: string | null
          replied?: boolean | null
          replied_at?: string | null
          reply_message?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          phone?: string | null
          replied?: boolean | null
          replied_at?: string | null
          reply_message?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      cookie_categories: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          is_required: boolean | null
          name: string
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_required?: boolean | null
          name: string
          sort_order?: number | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          is_required?: boolean | null
          name?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      cookie_consents: {
        Row: {
          accepted: boolean | null
          category_id: string | null
          consented_at: string | null
          device_id: string
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          accepted?: boolean | null
          category_id?: string | null
          consented_at?: string | null
          device_id: string
          id?: string
          user_id?: string | null
        }
        Update: {
          accepted?: boolean | null
          category_id?: string | null
          consented_at?: string | null
          device_id?: string
          id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cookie_consents_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "cookie_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      coupon_usages: {
        Row: {
          coupon_id: string
          id: string
          order_id: string | null
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          coupon_id: string
          id?: string
          order_id?: string | null
          used_at?: string | null
          user_id: string
        }
        Update: {
          coupon_id?: string
          id?: string
          order_id?: string | null
          used_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupon_usages_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_usages_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          code: string
          created_at: string | null
          current_uses: number | null
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean | null
          max_uses: number | null
          min_order_amount: number | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          current_uses?: number | null
          discount_type: string
          discount_value: number
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          min_order_amount?: number | null
        }
        Update: {
          code?: string
          created_at?: string | null
          current_uses?: number | null
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          max_uses?: number | null
          min_order_amount?: number | null
        }
        Relationships: []
      }
      exchange_rates: {
        Row: {
          from_currency: string
          id: string
          rate: number
          to_currency: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          from_currency?: string
          id?: string
          rate: number
          to_currency: string
          updated_at?: string | null
        }
        Update: {
          from_currency?: string
          id?: string
          rate?: number
          to_currency?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      exit_intent_popups: {
        Row: {
          cooldown_hours: number | null
          coupon_code: string | null
          created_at: string | null
          cta_text: string | null
          cta_url: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          message: string | null
          show_delay_ms: number | null
          show_on_exit: boolean | null
          show_on_load: boolean | null
          title: string
        }
        ComputedFields: never
        Insert: {
          cooldown_hours?: number | null
          coupon_code?: string | null
          created_at?: string | null
          cta_text?: string | null
          cta_url?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          message?: string | null
          show_delay_ms?: number | null
          show_on_exit?: boolean | null
          show_on_load?: boolean | null
          title: string
        }
        Update: {
          cooldown_hours?: number | null
          coupon_code?: string | null
          created_at?: string | null
          cta_text?: string | null
          cta_url?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          message?: string | null
          show_delay_ms?: number | null
          show_on_exit?: boolean | null
          show_on_load?: boolean | null
          title?: string
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount: number
          created_at: string
          description: string
          id: string
          order_id: string | null
          type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          description: string
          id?: string
          order_id?: string | null
          type: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string
          id?: string
          order_id?: string | null
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenses_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      faq_items: {
        Row: {
          answer: string
          created_at: string | null
          id: string
          is_active: boolean | null
          question: string
          sort_order: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          question: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          answer?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          question?: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_enabled: boolean | null
          key: string
          rollout_percentage: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_enabled?: boolean | null
          key: string
          rollout_percentage?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_enabled?: boolean | null
          key?: string
          rollout_percentage?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      filter_events: {
        Row: {
          created_at: string
          device_id: string | null
          event_type: string
          filter_key: string
          filter_value: string | null
          id: string
          page_path: string | null
          result_count: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id?: string | null
          event_type: string
          filter_key: string
          filter_value?: string | null
          id?: string
          page_path?: string | null
          result_count?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          device_id?: string | null
          event_type?: string
          filter_key?: string
          filter_value?: string | null
          id?: string
          page_path?: string | null
          result_count?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      iban_settings: {
        Row: {
          account_holder: string
          bank_name: string
          created_at: string
          iban: string
          id: string
          is_active: boolean
          notes: string | null
          sort_order: number
          swift_code: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_holder: string
          bank_name: string
          created_at?: string
          iban: string
          id?: string
          is_active?: boolean
          notes?: string | null
          sort_order?: number
          swift_code?: string | null
          updated_at?: string
        }
        Update: {
          account_holder?: string
          bank_name?: string
          created_at?: string
          iban?: string
          id?: string
          is_active?: boolean
          notes?: string | null
          sort_order?: number
          swift_code?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      live_support_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          thread_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          thread_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "live_support_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "live_support_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      live_support_threads: {
        Row: {
          created_at: string
          device_id: string
          id: string
          last_admin_notified_at: string | null
          last_message_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id: string
          id?: string
          last_admin_notified_at?: string | null
          last_message_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          device_id?: string
          id?: string
          last_admin_notified_at?: string | null
          last_message_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      login_verification_codes: {
        Row: {
          code_hash: string
          created_at: string
          email: string
          expires_at: string
          id: string
          used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          created_at?: string
          email: string
          expires_at: string
          id?: string
          used_at?: string | null
          user_id: string
        }
        Update: {
          code_hash?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      loyalty_points: {
        Row: {
          created_at: string
          description: string
          id: string
          order_id: string | null
          points: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          order_id?: string | null
          points?: number
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          order_id?: string | null
          points?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_points_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_campaigns: {
        Row: {
          body_html: string
          created_at: string | null
          created_by: string | null
          id: string
          recipient_count: number | null
          sent_at: string | null
          subject: string
        }
        ComputedFields: never
        Insert: {
          body_html: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          recipient_count?: number | null
          sent_at?: string | null
          subject: string
        }
        Update: {
          body_html?: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          recipient_count?: number | null
          sent_at?: string | null
          subject?: string
        }
        Relationships: []
      }
      newsletters: {
        Row: {
          email: string
          id: string
          is_active: boolean | null
          subscribed_at: string | null
          unsubscribed_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          email: string
          id?: string
          is_active?: boolean | null
          subscribed_at?: string | null
          unsubscribed_at?: string | null
          user_id?: string | null
        }
        Update: {
          email?: string
          id?: string
          is_active?: boolean | null
          subscribed_at?: string | null
          unsubscribed_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string | null
          id: string
          message: string
          read: boolean | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          message: string
          read?: boolean | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string
          read?: boolean | null
          user_id?: string | null
        }
        Relationships: []
      }
      order_items: {
        Row: {
          bracelet_cord_color: string | null
          created_at: string | null
          custom_name: string | null
          custom_photo_url: string | null
          id: string
          order_id: string
          price: number
          product_id: string
          quantity: number
          selected_ornaments: Json | null
          selected_size: string | null
        }
        ComputedFields: never
        Insert: {
          bracelet_cord_color?: string | null
          created_at?: string | null
          custom_name?: string | null
          custom_photo_url?: string | null
          id?: string
          order_id: string
          price: number
          product_id: string
          quantity: number
          selected_ornaments?: Json | null
          selected_size?: string | null
        }
        Update: {
          bracelet_cord_color?: string | null
          created_at?: string | null
          custom_name?: string | null
          custom_photo_url?: string | null
          id?: string
          order_id?: string
          price?: number
          product_id?: string
          quantity?: number
          selected_ornaments?: Json | null
          selected_size?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      order_notes: {
        Row: {
          admin_id: string
          created_at: string | null
          id: string
          note: string
          order_id: string
        }
        ComputedFields: never
        Insert: {
          admin_id: string
          created_at?: string | null
          id?: string
          note: string
          order_id: string
        }
        Update: {
          admin_id?: string
          created_at?: string | null
          id?: string
          note?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_notes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          applied_coupon_code: string | null
          created_at: string | null
          currency_code: string
          customer_note: string | null
          delivery_address: string | null
          delivery_type: Database["public"]["Enums"]["delivery_type"]
          discount_amount: number
          extra_fee: number | null
          extra_fee_paid: boolean | null
          extra_fee_reason: string | null
          extra_fee_requested_at: string | null
          iban_reference: string | null
          id: string
          invoice_sent_at: string | null
          loyalty_discount_amount: number
          loyalty_points_used: number
          order_code: string
          payment_method: string
          payment_status: string
          preparation_time: number | null
          preparation_unit: string | null
          rejection_reason: string | null
          returned_at: string | null
          shipping_company_id: string | null
          shipping_company_name: string | null
          shipping_fee: number | null
          status: Database["public"]["Enums"]["order_status"]
          subtotal_amount: number
          total_amount: number
          trashed: boolean | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          applied_coupon_code?: string | null
          created_at?: string | null
          currency_code?: string
          customer_note?: string | null
          delivery_address?: string | null
          delivery_type: Database["public"]["Enums"]["delivery_type"]
          discount_amount?: number
          extra_fee?: number | null
          extra_fee_paid?: boolean | null
          extra_fee_reason?: string | null
          extra_fee_requested_at?: string | null
          iban_reference?: string | null
          id?: string
          invoice_sent_at?: string | null
          loyalty_discount_amount?: number
          loyalty_points_used?: number
          order_code?: string
          payment_method?: string
          payment_status?: string
          preparation_time?: number | null
          preparation_unit?: string | null
          rejection_reason?: string | null
          returned_at?: string | null
          shipping_company_id?: string | null
          shipping_company_name?: string | null
          shipping_fee?: number | null
          status?: Database["public"]["Enums"]["order_status"]
          subtotal_amount?: number
          total_amount?: number
          trashed?: boolean | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          applied_coupon_code?: string | null
          created_at?: string | null
          currency_code?: string
          customer_note?: string | null
          delivery_address?: string | null
          delivery_type?: Database["public"]["Enums"]["delivery_type"]
          discount_amount?: number
          extra_fee?: number | null
          extra_fee_paid?: boolean | null
          extra_fee_reason?: string | null
          extra_fee_requested_at?: string | null
          iban_reference?: string | null
          id?: string
          invoice_sent_at?: string | null
          loyalty_discount_amount?: number
          loyalty_points_used?: number
          order_code?: string
          payment_method?: string
          payment_status?: string
          preparation_time?: number | null
          preparation_unit?: string | null
          rejection_reason?: string | null
          returned_at?: string | null
          shipping_company_id?: string | null
          shipping_company_name?: string | null
          shipping_fee?: number | null
          status?: Database["public"]["Enums"]["order_status"]
          subtotal_amount?: number
          total_amount?: number
          trashed?: boolean | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_shipping_company_id_fkey"
            columns: ["shipping_company_id"]
            isOneToOne: false
            referencedRelation: "shipping_companies"
            referencedColumns: ["id"]
          },
        ]
      }
      premium_benefits: {
        Row: {
          benefit_text: string
          created_at: string | null
          id: string
          plan_id: string | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          benefit_text: string
          created_at?: string | null
          id?: string
          plan_id?: string | null
          sort_order?: number | null
        }
        Update: {
          benefit_text?: string
          created_at?: string | null
          id?: string
          plan_id?: string | null
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "premium_benefits_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "premium_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      premium_memberships: {
        Row: {
          created_at: string | null
          expires_at: string | null
          id: string
          is_trial: boolean | null
          plan_id: string | null
          starts_at: string | null
          status: string
          trial_days: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_trial?: boolean | null
          plan_id?: string | null
          starts_at?: string | null
          status?: string
          trial_days?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_trial?: boolean | null
          plan_id?: string | null
          starts_at?: string | null
          status?: string
          trial_days?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "premium_memberships_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "premium_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      premium_plans: {
        Row: {
          created_at: string | null
          description: string | null
          discount_percent: number | null
          duration_days: number
          early_access: boolean | null
          free_shipping: boolean | null
          id: string
          is_active: boolean | null
          name: string
          price: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          discount_percent?: number | null
          duration_days?: number
          early_access?: boolean | null
          free_shipping?: boolean | null
          id?: string
          is_active?: boolean | null
          name: string
          price?: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          discount_percent?: number | null
          duration_days?: number
          early_access?: boolean | null
          free_shipping?: boolean | null
          id?: string
          is_active?: boolean | null
          name?: string
          price?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      premium_requests: {
        Row: {
          created_at: string | null
          id: string
          plan_id: string | null
          rejection_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          plan_id?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          plan_id?: string | null
          rejection_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "premium_requests_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "premium_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      product_analytics: {
        Row: {
          cart_add_count: number | null
          created_at: string | null
          id: string
          last_viewed_at: string | null
          product_id: string | null
          view_count: number | null
        }
        ComputedFields: never
        Insert: {
          cart_add_count?: number | null
          created_at?: string | null
          id?: string
          last_viewed_at?: string | null
          product_id?: string | null
          view_count?: number | null
        }
        Update: {
          cart_add_count?: number | null
          created_at?: string | null
          id?: string
          last_viewed_at?: string | null
          product_id?: string | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_analytics_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: true
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_categories: {
        Row: {
          category_id: string
          created_at: string
          id: string
          product_id: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          created_at?: string
          id?: string
          product_id: string
        }
        Update: {
          category_id?: string
          created_at?: string
          id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_categories_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_files: {
        Row: {
          content_type: string | null
          created_at: string
          file_name: string | null
          file_url: string
          id: string
          product_id: string
        }
        ComputedFields: never
        Insert: {
          content_type?: string | null
          created_at?: string
          file_name?: string | null
          file_url: string
          id?: string
          product_id: string
        }
        Update: {
          content_type?: string | null
          created_at?: string
          file_name?: string | null
          file_url?: string
          id?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_files_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_images: {
        Row: {
          created_at: string | null
          id: string
          image_url: string
          product_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          image_url: string
          product_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          image_url?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_ornaments: {
        Row: {
          created_at: string | null
          extra_price: number
          id: string
          image_url: string | null
          is_active: boolean | null
          max_per_product: number | null
          name: string
          product_id: string
          sort_order: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          extra_price?: number
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          max_per_product?: number | null
          name: string
          product_id: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          extra_price?: number
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          max_per_product?: number | null
          name?: string
          product_id?: string
          sort_order?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_ornaments_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_purchase_pairs: {
        Row: {
          id: string
          paired_product_id: string | null
          product_id: string | null
          purchase_count: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          paired_product_id?: string | null
          product_id?: string | null
          purchase_count?: number | null
          updated_at?: string | null
        }
        Update: {
          id?: string
          paired_product_id?: string | null
          product_id?: string | null
          purchase_count?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_purchase_pairs_paired_product_id_fkey"
            columns: ["paired_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_purchase_pairs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_questions: {
        Row: {
          answer: string | null
          answered_at: string | null
          created_at: string | null
          id: string
          product_id: string
          question: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          answered_at?: string | null
          created_at?: string | null
          id?: string
          product_id: string
          question: string
          user_id: string
        }
        Update: {
          answer?: string | null
          answered_at?: string | null
          created_at?: string | null
          id?: string
          product_id?: string
          question?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_questions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_reviews: {
        Row: {
          admin_reply: string | null
          admin_reply_at: string | null
          comment: string | null
          created_at: string | null
          hide_lastname: boolean
          id: string
          product_id: string
          rating: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_reply?: string | null
          admin_reply_at?: string | null
          comment?: string | null
          created_at?: string | null
          hide_lastname?: boolean
          id?: string
          product_id: string
          rating: number
          user_id: string
        }
        Update: {
          admin_reply?: string | null
          admin_reply_at?: string | null
          comment?: string | null
          created_at?: string | null
          hide_lastname?: boolean
          id?: string
          product_id?: string
          rating?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_suggestions: {
        Row: {
          created_at: string
          display_name: string
          id: string
          request_id: string
          status: string
          suggestion: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          id?: string
          request_id: string
          status?: string
          suggestion: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string
          id?: string
          request_id?: string
          status?: string
          suggestion?: string
          user_id?: string | null
        }
        Relationships: []
      }
      product_translations: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          language_code: string
          product_id: string
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          language_code: string
          product_id: string
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          language_code?: string
          product_id?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_translations_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          created_at: string | null
          id: string
          price_diff: number | null
          product_id: string
          sku: string | null
          stock_quantity: number | null
          variant_name: string
          variant_value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          price_diff?: number | null
          product_id: string
          sku?: string | null
          stock_quantity?: number | null
          variant_name: string
          variant_value: string
        }
        Update: {
          created_at?: string | null
          id?: string
          price_diff?: number | null
          product_id?: string
          sku?: string | null
          stock_quantity?: number | null
          variant_name?: string
          variant_value?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          allowed_file_types: string[] | null
          allows_custom_photo: boolean | null
          allows_ornaments: boolean | null
          available_sizes: string[] | null
          category_id: string | null
          created_at: string | null
          description: string | null
          discounted_price: number | null
          id: string
          is_name_customizable: boolean | null
          made_to_order: boolean | null
          price: number
          product_badge: string | null
          promotion_badges: string[] | null
          sales_count: number | null
          stock_quantity: number | null
          stock_status: string | null
          tags: string[] | null
          title: string
          updated_at: string | null
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          allowed_file_types?: string[] | null
          allows_custom_photo?: boolean | null
          allows_ornaments?: boolean | null
          available_sizes?: string[] | null
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          discounted_price?: number | null
          id?: string
          is_name_customizable?: boolean | null
          made_to_order?: boolean | null
          price: number
          product_badge?: string | null
          promotion_badges?: string[] | null
          sales_count?: number | null
          stock_quantity?: number | null
          stock_status?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
          video_url?: string | null
        }
        Update: {
          allowed_file_types?: string[] | null
          allows_custom_photo?: boolean | null
          allows_ornaments?: boolean | null
          available_sizes?: string[] | null
          category_id?: string | null
          created_at?: string | null
          description?: string | null
          discounted_price?: number | null
          id?: string
          is_name_customizable?: boolean | null
          made_to_order?: boolean | null
          price?: number
          product_badge?: string | null
          promotion_badges?: string[] | null
          sales_count?: number | null
          stock_quantity?: number | null
          stock_status?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          address: string
          avatar_url: string | null
          created_at: string | null
          district: string
          email: string | null
          first_name: string
          id: string
          last_name: string
          phone: string
          province: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address: string
          avatar_url?: string | null
          created_at?: string | null
          district: string
          email?: string | null
          first_name: string
          id: string
          last_name: string
          phone: string
          province: string
          updated_at?: string | null
        }
        Update: {
          address?: string
          avatar_url?: string | null
          created_at?: string | null
          district?: string
          email?: string | null
          first_name?: string
          id?: string
          last_name?: string
          phone?: string
          province?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string
          id: string
          used_by_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          used_by_count?: number
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          used_by_count?: number
          user_id?: string
        }
        Relationships: []
      }
      referral_usages: {
        Row: {
          coupon_given: boolean | null
          created_at: string
          id: string
          referred_id: string
          referrer_id: string
        }
        ComputedFields: never
        Insert: {
          coupon_given?: boolean | null
          created_at?: string
          id?: string
          referred_id: string
          referrer_id: string
        }
        Update: {
          coupon_given?: boolean | null
          created_at?: string
          id?: string
          referred_id?: string
          referrer_id?: string
        }
        Relationships: []
      }
      return_requests: {
        Row: {
          admin_note: string | null
          created_at: string
          id: string
          order_id: string
          reason: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          created_at?: string
          id?: string
          order_id: string
          reason: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_note?: string | null
          created_at?: string
          id?: string
          order_id?: string
          reason?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "return_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_discounts: {
        Row: {
          category_id: string | null
          created_at: string
          discount_percent: number
          ends_at: string
          id: string
          is_active: boolean
          product_id: string | null
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          discount_percent: number
          ends_at: string
          id?: string
          is_active?: boolean
          product_id?: string | null
          starts_at: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          discount_percent?: number
          ends_at?: string
          id?: string
          is_active?: boolean
          product_id?: string | null
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_discounts_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_discounts_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      search_history: {
        Row: {
          created_at: string | null
          id: string
          results_count: number | null
          search_query: string
          session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          results_count?: number | null
          search_query: string
          session_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          results_count?: number | null
          search_query?: string
          session_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      security_advisor_logs: {
        Row: {
          created_at: string
          error_code: string | null
          id: string
          ip_address: string | null
          latency_ms: number | null
          message_count: number | null
          model: string | null
          prompt: string
          response: string | null
          status_code: number | null
          user_agent: string | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_code?: string | null
          id?: string
          ip_address?: string | null
          latency_ms?: number | null
          message_count?: number | null
          model?: string | null
          prompt: string
          response?: string | null
          status_code?: number | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          error_code?: string | null
          id?: string
          ip_address?: string | null
          latency_ms?: number | null
          message_count?: number | null
          model?: string | null
          prompt?: string
          response?: string | null
          status_code?: number | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      shipping_companies: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          shipping_fee: number | null
          sort_order: number | null
          tracking_url: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          shipping_fee?: number | null
          sort_order?: number | null
          tracking_url?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          shipping_fee?: number | null
          sort_order?: number | null
          tracking_url?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      shipping_settings: {
        Row: {
          base_fee: number
          delivery_type: string
          id: string
          is_active: boolean | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          base_fee?: number
          delivery_type: string
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Update: {
          base_fee?: number
          delivery_type?: string
          id?: string
          is_active?: boolean | null
          updated_at?: string | null
        }
        Relationships: []
      }
      site_policies: {
        Row: {
          content: string | null
          id: string
          is_active: boolean | null
          policy_type: string
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          id?: string
          is_active?: boolean | null
          policy_type: string
          title: string
          updated_at?: string | null
        }
        Update: {
          content?: string | null
          id?: string
          is_active?: boolean | null
          policy_type?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          address: string | null
          email: string | null
          id: string
          location_url: string | null
          phone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          email?: string | null
          id?: string
          location_url?: string | null
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          email?: string | null
          id?: string
          location_url?: string | null
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      social_media: {
        Row: {
          google_business: string | null
          id: string
          instagram: string | null
          linkedin: string | null
          updated_at: string | null
          whatsapp: string | null
          youtube: string | null
        }
        ComputedFields: never
        Insert: {
          google_business?: string | null
          id?: string
          instagram?: string | null
          linkedin?: string | null
          updated_at?: string | null
          whatsapp?: string | null
          youtube?: string | null
        }
        Update: {
          google_business?: string | null
          id?: string
          instagram?: string | null
          linkedin?: string | null
          updated_at?: string | null
          whatsapp?: string | null
          youtube?: string | null
        }
        Relationships: []
      }
      social_media_items: {
        Row: {
          created_at: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          logo_url: string | null
          name: string
          sort_order: number | null
          updated_at: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          sort_order?: number | null
          updated_at?: string | null
          url: string
        }
        Update: {
          created_at?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          sort_order?: number | null
          updated_at?: string | null
          url?: string
        }
        Relationships: []
      }
      sponsors: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          link: string | null
          logo_url: string | null
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          link?: string | null
          logo_url?: string | null
          name: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          link?: string | null
          logo_url?: string | null
          name?: string
        }
        Relationships: []
      }
      stock_notifications: {
        Row: {
          created_at: string | null
          email: string | null
          id: string
          notified: boolean | null
          product_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email?: string | null
          id?: string
          notified?: boolean | null
          product_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          email?: string | null
          id?: string
          notified?: boolean | null
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_notifications_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      support_guest_credentials: {
        Row: {
          thread_id: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          thread_id: string
          token_hash: string
        }
        Update: {
          thread_id?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_guest_credentials_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: true
            referencedRelation: "live_support_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      support_ticket_messages: {
        Row: {
          attachments: Json | null
          created_at: string | null
          id: string
          is_admin: boolean | null
          message: string
          sender_id: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          attachments?: Json | null
          created_at?: string | null
          id?: string
          is_admin?: boolean | null
          message: string
          sender_id: string
          ticket_id: string
        }
        Update: {
          attachments?: Json | null
          created_at?: string | null
          id?: string
          is_admin?: boolean | null
          message?: string
          sender_id?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_admin: string | null
          category: string | null
          created_at: string | null
          id: string
          priority: string | null
          status: string
          subject: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_admin?: string | null
          category?: string | null
          created_at?: string | null
          id?: string
          priority?: string | null
          status?: string
          subject: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          assigned_admin?: string | null
          category?: string | null
          created_at?: string | null
          id?: string
          priority?: string | null
          status?: string
          subject?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      supported_languages: {
        Row: {
          code: string
          created_at: string | null
          currency_code: string
          currency_symbol: string
          id: string
          is_active: boolean | null
          is_default: boolean | null
          name: string
          native_name: string
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          currency_code: string
          currency_symbol: string
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          name: string
          native_name: string
          sort_order?: number | null
        }
        Update: {
          code?: string
          created_at?: string | null
          currency_code?: string
          currency_symbol?: string
          id?: string
          is_active?: boolean | null
          is_default?: boolean | null
          name?: string
          native_name?: string
          sort_order?: number | null
        }
        Relationships: []
      }
      translations: {
        Row: {
          created_at: string | null
          id: string
          language_code: string
          translation_key: string
          translation_value: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          language_code: string
          translation_key: string
          translation_value: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          language_code?: string
          translation_key?: string
          translation_value?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      two_factor_settings: {
        Row: {
          created_at: string
          id: string
          is_enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      urgency_settings: {
        Row: {
          display_text: string | null
          id: string
          is_enabled: boolean | null
          setting_key: string
          threshold: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          display_text?: string | null
          id?: string
          is_enabled?: boolean | null
          setting_key: string
          threshold?: number | null
          updated_at?: string | null
        }
        Update: {
          display_text?: string | null
          id?: string
          is_enabled?: boolean | null
          setting_key?: string
          threshold?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string | null
          custom_role: string | null
          id: string
          is_main_admin: boolean | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          custom_role?: string | null
          id?: string
          is_main_admin?: boolean | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          custom_role?: string | null
          id?: string
          is_main_admin?: boolean | null
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      visitor_analytics: {
        Row: {
          duration: number | null
          id: string
          left_at: string | null
          page_path: string
          source: string
          user_id: string | null
          visited_at: string | null
        }
        ComputedFields: never
        Insert: {
          duration?: number | null
          id?: string
          left_at?: string | null
          page_path: string
          source?: string
          user_id?: string | null
          visited_at?: string | null
        }
        Update: {
          duration?: number | null
          id?: string
          left_at?: string | null
          page_path?: string
          source?: string
          user_id?: string | null
          visited_at?: string | null
        }
        Relationships: []
      }
      webhook_logs: {
        Row: {
          created_at: string | null
          event_type: string
          id: string
          payload: Json | null
          response_body: string | null
          response_status: number | null
          webhook_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          event_type: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          webhook_id?: string | null
        }
        Update: {
          created_at?: string | null
          event_type?: string
          id?: string
          payload?: Json | null
          response_body?: string | null
          response_status?: number | null
          webhook_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "webhook_logs_webhook_id_fkey"
            columns: ["webhook_id"]
            isOneToOne: false
            referencedRelation: "webhooks"
            referencedColumns: ["id"]
          },
        ]
      }
      webhooks: {
        Row: {
          created_at: string | null
          event_types: string[]
          id: string
          is_active: boolean | null
          name: string
          secret: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          event_types?: string[]
          id?: string
          is_active?: boolean | null
          name: string
          secret?: string | null
          url: string
        }
        Update: {
          created_at?: string | null
          event_types?: string[]
          id?: string
          is_active?: boolean | null
          name?: string
          secret?: string | null
          url?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_support_thread: {
        Args: { p_guest_token?: string; p_thread_id: string }
        Returns: boolean
      }
      checkout_store_cart: {
        Args: {
          p_coupon_code?: string
          p_currency_code?: string
          p_delivery_type: string
          p_loyalty_points?: number
          p_payment_method: string
          p_shipping_company_id?: string
        }
        Returns: Json
      }
      checkout_verified_cart: {
        Args: {
          p_coupon_code?: string
          p_currency_code?: string
          p_delivery_type: string
          p_loyalty_points?: number
          p_payment_method: string
        }
        Returns: Json
      }
      effective_product_price: {
        Args: { p_at?: string; p_product_id: string }
        Returns: number
      }
      email_has_password: { Args: { p_email: string }; Returns: boolean }
      generate_hashed_backup_code: {
        Args: { user_id_param: string }
        Returns: string
      }
      generate_order_code: { Args: Record<PropertyKey, never>; Returns: string }
      get_daily_submission_count: {
        Args: { p_table_name: string; p_user_id: string }
        Returns: number
      }
      get_loyalty_balance: { Args: { p_user_id: string }; Returns: number }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hash_backup_code: { Args: { plain_code: string }; Returns: string }
      import_guest_cart: { Args: { p_items: Json }; Returns: number }
      increment_coupon_usage: {
        Args: { p_coupon_id: string }
        Returns: undefined
      }
      increment_product_view: {
        Args: { p_product_id: string }
        Returns: undefined
      }
      is_premium_user: { Args: { p_user_id: string }; Returns: boolean }
      lookup_referral_owner: { Args: { p_code: string }; Returns: string }
      open_support_thread: { Args: { p_device_id: string }; Returns: Json }
      product_prices: {
        Args: { p_ids: string[] }
        Returns: {
          effective_price: number
          id: string
        }[]
      }
      read_support_messages: {
        Args: { p_guest_token?: string; p_thread_id: string }
        Returns: {
          content: string
          created_at: string
          id: string
          role: string
          thread_id: string
        }[]
        SetofOptions: {
          from: "*"
          to: "live_support_messages"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      redeem_loyalty_points: {
        Args: { p_order_id: string; p_points: number }
        Returns: Json
      }
      redeem_referral_code: { Args: { p_code: string }; Returns: Json }
      validate_coupon: {
        Args: { p_code: string; p_order_total: number; p_user_id: string }
        Returns: {
          coupon_id: string
          discount_type: string
          discount_value: number
          error_message: string
          is_valid: boolean
        }[]
      }
      verify_backup_code: {
        Args: { plain_code: string; user_id_param: string }
        Returns: boolean
      }
      visitor_summary: {
        Args: { p_from: string; p_source?: string; p_to: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "user"
      delivery_type: "home_delivery" | "pickup"
      order_status:
        | "pending"
        | "confirmed"
        | "preparing"
        | "ready"
        | "in_delivery"
        | "delivered"
        | "rejected"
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
      delivery_type: ["home_delivery", "pickup"],
      order_status: [
        "pending",
        "confirmed",
        "preparing",
        "ready",
        "in_delivery",
        "delivered",
        "rejected",
      ],
    },
  },
} as const
