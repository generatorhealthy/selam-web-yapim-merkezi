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
      accounting_documents: {
        Row: {
          created_at: string
          file_name: string
          file_size: number | null
          file_url: string
          id: string
          month: number
          notes: string | null
          updated_at: string
          uploaded_by: string | null
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_size?: number | null
          file_url: string
          id?: string
          month: number
          notes?: string | null
          updated_at?: string
          uploaded_by?: string | null
          year: number
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number | null
          file_url?: string
          id?: string
          month?: number
          notes?: string | null
          updated_at?: string
          uploaded_by?: string | null
          year?: number
        }
        Relationships: []
      }
      ad_intel_settings: {
        Row: {
          ad_account_id: string | null
          ad_account_name: string | null
          attribution_started_at: string | null
          connection_source: string | null
          high_conf_min_paid: number
          id: number
          last_error: string | null
          last_sync_at: string | null
          last_sync_status: string | null
          min_attribution_completeness: number
          min_days_active: number
          min_leads_for_decision: number
          min_purchases_for_scale: number
          min_roas_for_keep: number
          min_roas_for_scale: number
          min_spend_for_pause: number
          qualified_threshold: number
          target_cac: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ad_account_id?: string | null
          ad_account_name?: string | null
          attribution_started_at?: string | null
          connection_source?: string | null
          high_conf_min_paid?: number
          id?: number
          last_error?: string | null
          last_sync_at?: string | null
          last_sync_status?: string | null
          min_attribution_completeness?: number
          min_days_active?: number
          min_leads_for_decision?: number
          min_purchases_for_scale?: number
          min_roas_for_keep?: number
          min_roas_for_scale?: number
          min_spend_for_pause?: number
          qualified_threshold?: number
          target_cac?: number
          updated_at?: string
        }
        Update: {
          ad_account_id?: string | null
          ad_account_name?: string | null
          attribution_started_at?: string | null
          connection_source?: string | null
          high_conf_min_paid?: number
          id?: number
          last_error?: string | null
          last_sync_at?: string | null
          last_sync_status?: string | null
          min_attribution_completeness?: number
          min_days_active?: number
          min_leads_for_decision?: number
          min_purchases_for_scale?: number
          min_roas_for_keep?: number
          min_roas_for_scale?: number
          min_spend_for_pause?: number
          qualified_threshold?: number
          target_cac?: number
          updated_at?: string
        }
        Relationships: []
      }
      admin_activity_logs: {
        Row: {
          action_type: string
          created_at: string
          details: string | null
          id: string
          ip_address: string | null
          page_title: string | null
          page_url: string | null
          session_end: string | null
          session_start: string | null
          user_agent: string | null
          user_email: string | null
          user_id: string
          user_name: string | null
          user_role: string | null
        }
        ComputedFields: never
        Insert: {
          action_type?: string
          created_at?: string
          details?: string | null
          id?: string
          ip_address?: string | null
          page_title?: string | null
          page_url?: string | null
          session_end?: string | null
          session_start?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_id: string
          user_name?: string | null
          user_role?: string | null
        }
        Update: {
          action_type?: string
          created_at?: string
          details?: string | null
          id?: string
          ip_address?: string | null
          page_title?: string | null
          page_url?: string | null
          session_end?: string | null
          session_start?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string
          user_name?: string | null
          user_role?: string | null
        }
        Relationships: []
      }
      admin_login_attempts: {
        Row: {
          attempt_count: number
          blocked_until: string | null
          created_at: string
          email: string
          id: string
          ip_address: string | null
          is_blocked: boolean
          last_attempt_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_count?: number
          blocked_until?: string | null
          created_at?: string
          email: string
          id?: string
          ip_address?: string | null
          is_blocked?: boolean
          last_attempt_at?: string
        }
        Update: {
          attempt_count?: number
          blocked_until?: string | null
          created_at?: string
          email?: string
          id?: string
          ip_address?: string | null
          is_blocked?: boolean
          last_attempt_at?: string
        }
        Relationships: []
      }
      admin_login_challenge_claims: {
        Row: {
          created_at: string
          expires_at: string
          nonce_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          nonce_hash: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          nonce_hash?: string
        }
        Relationships: []
      }
      ai_ad_recommendations: {
        Row: {
          campaign_id: string | null
          campaign_name: string | null
          confidence: string
          confidence_factors: Json | null
          created_at: string
          created_by: string | null
          decision: string
          decision_reason_metrics: string | null
          entity_id: string | null
          entity_name: string | null
          id: string
          level: string
          metrics: NonNullable<Json>
          period_days: number
          reason: string
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          campaign_name?: string | null
          confidence: string
          confidence_factors?: Json | null
          created_at?: string
          created_by?: string | null
          decision: string
          decision_reason_metrics?: string | null
          entity_id?: string | null
          entity_name?: string | null
          id?: string
          level?: string
          metrics?: NonNullable<Json>
          period_days: number
          reason: string
        }
        Update: {
          campaign_id?: string | null
          campaign_name?: string | null
          confidence?: string
          confidence_factors?: Json | null
          created_at?: string
          created_by?: string | null
          decision?: string
          decision_reason_metrics?: string | null
          entity_id?: string | null
          entity_name?: string | null
          id?: string
          level?: string
          metrics?: NonNullable<Json>
          period_days?: number
          reason?: string
        }
        Relationships: []
      }
      ai_call_queue: {
        Row: {
          attempt_no: number
          created_at: string
          id: string
          last_error: string | null
          lead_id: string
          priority: number
          scheduled_at: string
          session_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempt_no?: number
          created_at?: string
          id?: string
          last_error?: string | null
          lead_id: string
          priority?: number
          scheduled_at?: string
          session_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          attempt_no?: number
          created_at?: string
          id?: string
          last_error?: string | null
          lead_id?: string
          priority?: number
          scheduled_at?: string
          session_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      ai_call_sessions: {
        Row: {
          callback_at: string | null
          channel_id: string | null
          created_at: string
          ended_at: string | null
          error_message: string | null
          id: string
          is_test: boolean
          lead_id: string | null
          lead_name: string | null
          lead_phone: string | null
          line_prefix: string | null
          outcome: string | null
          started_at: string
          status: string
          transcript: NonNullable<Json>
          transferred_extension: string | null
          transferred_specialist_id: string | null
          transferred_specialist_name: string | null
        }
        ComputedFields: never
        Insert: {
          callback_at?: string | null
          channel_id?: string | null
          created_at?: string
          ended_at?: string | null
          error_message?: string | null
          id?: string
          is_test?: boolean
          lead_id?: string | null
          lead_name?: string | null
          lead_phone?: string | null
          line_prefix?: string | null
          outcome?: string | null
          started_at?: string
          status?: string
          transcript?: NonNullable<Json>
          transferred_extension?: string | null
          transferred_specialist_id?: string | null
          transferred_specialist_name?: string | null
        }
        Update: {
          callback_at?: string | null
          channel_id?: string | null
          created_at?: string
          ended_at?: string | null
          error_message?: string | null
          id?: string
          is_test?: boolean
          lead_id?: string | null
          lead_name?: string | null
          lead_phone?: string | null
          line_prefix?: string | null
          outcome?: string | null
          started_at?: string
          status?: string
          transcript?: NonNullable<Json>
          transferred_extension?: string | null
          transferred_specialist_id?: string | null
          transferred_specialist_name?: string | null
        }
        Relationships: []
      }
      ai_call_settings: {
        Row: {
          active_line_prefix: string
          enabled: boolean
          id: string
          line_80_busy_until: string | null
          line_81_busy_until: string | null
          line_cooldown_seconds: number
          line_prefixes: string[]
          max_calls_per_day: number
          no_answer_window_end_hour: number
          retry_gap_minutes: number
          system_prompt: string | null
          updated_at: string
          updated_by: string | null
          voice: string
          work_end_hour: number
          work_start_hour: number
        }
        ComputedFields: never
        Insert: {
          active_line_prefix?: string
          enabled?: boolean
          id?: string
          line_80_busy_until?: string | null
          line_81_busy_until?: string | null
          line_cooldown_seconds?: number
          line_prefixes?: string[]
          max_calls_per_day?: number
          no_answer_window_end_hour?: number
          retry_gap_minutes?: number
          system_prompt?: string | null
          updated_at?: string
          updated_by?: string | null
          voice?: string
          work_end_hour?: number
          work_start_hour?: number
        }
        Update: {
          active_line_prefix?: string
          enabled?: boolean
          id?: string
          line_80_busy_until?: string | null
          line_81_busy_until?: string | null
          line_cooldown_seconds?: number
          line_prefixes?: string[]
          max_calls_per_day?: number
          no_answer_window_end_hour?: number
          retry_gap_minutes?: number
          system_prompt?: string | null
          updated_at?: string
          updated_by?: string | null
          voice?: string
          work_end_hour?: number
          work_start_hour?: number
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          anonymous_session_id: string | null
          created_at: string
          event_id: string | null
          event_name: string
          event_properties: NonNullable<Json>
          fbc: string | null
          fbp: string | null
          id: string
          is_test: boolean
          meta_ad_id: string | null
          meta_adset_id: string | null
          meta_campaign_id: string | null
          user_id: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          anonymous_session_id?: string | null
          created_at?: string
          event_id?: string | null
          event_name: string
          event_properties?: NonNullable<Json>
          fbc?: string | null
          fbp?: string | null
          id?: string
          is_test?: boolean
          meta_ad_id?: string | null
          meta_adset_id?: string | null
          meta_campaign_id?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_source?: string | null
        }
        Update: {
          anonymous_session_id?: string | null
          created_at?: string
          event_id?: string | null
          event_name?: string
          event_properties?: NonNullable<Json>
          fbc?: string | null
          fbp?: string | null
          id?: string
          is_test?: boolean
          meta_ad_id?: string | null
          meta_adset_id?: string | null
          meta_campaign_id?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      appointment_delivery_claims: {
        Row: {
          appointment_id: string
          channel: string
          created_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appointment_id: string
          channel: string
          created_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          appointment_id?: string
          channel?: string
          created_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_delivery_claims_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_notification_authority: {
        Row: {
          appointment_id: string
          created_at: string
          expires_at: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          appointment_id: string
          created_at?: string
          expires_at: string
          token_hash: string
        }
        Update: {
          appointment_id?: string
          created_at?: string
          expires_at?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointment_notification_authority_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: true
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
        ]
      }
      appointment_notification_claims: {
        Row: {
          appointment_id: string
          caller: string
          created_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appointment_id: string
          caller?: string
          created_at?: string
          status?: string
          updated_at?: string
        }
        Update: {
          appointment_id?: string
          caller?: string
          created_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      appointment_phone_challenges: {
        Row: {
          attempts: number
          code_hash: string
          consumed_at: string | null
          created_at: string
          expires_at: string
          id: string
          phone: string
          proof_hash: string | null
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          consumed_at?: string | null
          created_at?: string
          expires_at: string
          id?: string
          phone: string
          proof_hash?: string | null
          verified_at?: string | null
        }
        Update: {
          attempts?: number
          code_hash?: string
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          phone?: string
          proof_hash?: string | null
          verified_at?: string | null
        }
        Relationships: []
      }
      appointment_phone_release: {
        Row: {
          enabled: boolean
          id: boolean
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          id?: boolean
        }
        Update: {
          enabled?: boolean
          id?: boolean
        }
        Relationships: []
      }
      appointments: {
        Row: {
          admin_released_at: string | null
          admin_released_by: string | null
          admin_review_required: boolean
          appointment_date: string
          appointment_time: string
          appointment_type: string
          consultation_topic: string | null
          created_at: string | null
          created_by_specialist: boolean | null
          id: string
          ip_address: string | null
          notes: string | null
          patient_email: string
          patient_name: string
          patient_phone: string
          patient_user_id: string | null
          specialist_id: string | null
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_released_at?: string | null
          admin_released_by?: string | null
          admin_review_required?: boolean
          appointment_date: string
          appointment_time: string
          appointment_type: string
          consultation_topic?: string | null
          created_at?: string | null
          created_by_specialist?: boolean | null
          id?: string
          ip_address?: string | null
          notes?: string | null
          patient_email: string
          patient_name: string
          patient_phone: string
          patient_user_id?: string | null
          specialist_id?: string | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          admin_released_at?: string | null
          admin_released_by?: string | null
          admin_review_required?: boolean
          appointment_date?: string
          appointment_time?: string
          appointment_type?: string
          consultation_topic?: string | null
          created_at?: string | null
          created_by_specialist?: boolean | null
          id?: string
          ip_address?: string | null
          notes?: string | null
          patient_email?: string
          patient_name?: string
          patient_phone?: string
          patient_user_id?: string | null
          specialist_id?: string | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointments_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      automatic_orders: {
        Row: {
          amount: number
          company_name: string | null
          company_tax_no: string | null
          company_tax_office: string | null
          created_at: string
          current_month: number | null
          customer_address: string | null
          customer_city: string | null
          customer_email: string
          customer_name: string
          customer_phone: string | null
          customer_tc_no: string | null
          customer_type: string
          id: string
          is_active: boolean | null
          iyzico_customer_reference_code: string | null
          last_card_update_at: string | null
          monthly_payment_day: number
          package_name: string
          package_type: string
          paid_months: number[] | null
          payment_method: string
          registration_date: string
          subscription_reference_code: string | null
          total_months: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          created_at?: string
          current_month?: number | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email: string
          customer_name: string
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string
          id?: string
          is_active?: boolean | null
          iyzico_customer_reference_code?: string | null
          last_card_update_at?: string | null
          monthly_payment_day: number
          package_name: string
          package_type: string
          paid_months?: number[] | null
          payment_method: string
          registration_date: string
          subscription_reference_code?: string | null
          total_months?: number
          updated_at?: string
        }
        Update: {
          amount?: number
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          created_at?: string
          current_month?: number | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string
          customer_name?: string
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string
          id?: string
          is_active?: boolean | null
          iyzico_customer_reference_code?: string | null
          last_card_update_at?: string | null
          monthly_payment_day?: number
          package_name?: string
          package_type?: string
          paid_months?: number[] | null
          payment_method?: string
          registration_date?: string
          subscription_reference_code?: string | null
          total_months?: number
          updated_at?: string
        }
        Relationships: []
      }
      backup_1796227201_appointments: {
        Row: {
          admin_released_at: string | null
          admin_released_by: string | null
          admin_review_required: boolean | null
          appointment_date: string | null
          appointment_time: string | null
          appointment_type: string | null
          consultation_topic: string | null
          created_at: string | null
          created_by_specialist: boolean | null
          id: string | null
          ip_address: string | null
          notes: string | null
          patient_email: string | null
          patient_name: string | null
          patient_phone: string | null
          patient_user_id: string | null
          specialist_id: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_released_at?: string | null
          admin_released_by?: string | null
          admin_review_required?: boolean | null
          appointment_date?: string | null
          appointment_time?: string | null
          appointment_type?: string | null
          consultation_topic?: string | null
          created_at?: string | null
          created_by_specialist?: boolean | null
          id?: string | null
          ip_address?: string | null
          notes?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_phone?: string | null
          patient_user_id?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_released_at?: string | null
          admin_released_by?: string | null
          admin_review_required?: boolean | null
          appointment_date?: string | null
          appointment_time?: string | null
          appointment_type?: string | null
          consultation_topic?: string | null
          created_at?: string | null
          created_by_specialist?: boolean | null
          id?: string | null
          ip_address?: string | null
          notes?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_phone?: string | null
          patient_user_id?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796227201_automatic_orders: {
        Row: {
          amount: number | null
          company_name: string | null
          company_tax_no: string | null
          company_tax_office: string | null
          created_at: string | null
          current_month: number | null
          customer_address: string | null
          customer_city: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          customer_tc_no: string | null
          customer_type: string | null
          id: string | null
          is_active: boolean | null
          iyzico_customer_reference_code: string | null
          last_card_update_at: string | null
          monthly_payment_day: number | null
          package_name: string | null
          package_type: string | null
          paid_months: number[] | null
          payment_method: string | null
          registration_date: string | null
          subscription_reference_code: string | null
          total_months: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          created_at?: string | null
          current_month?: number | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          id?: string | null
          is_active?: boolean | null
          iyzico_customer_reference_code?: string | null
          last_card_update_at?: string | null
          monthly_payment_day?: number | null
          package_name?: string | null
          package_type?: string | null
          paid_months?: number[] | null
          payment_method?: string | null
          registration_date?: string | null
          subscription_reference_code?: string | null
          total_months?: number | null
          updated_at?: string | null
        }
        Update: {
          amount?: number | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          created_at?: string | null
          current_month?: number | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          id?: string | null
          is_active?: boolean | null
          iyzico_customer_reference_code?: string | null
          last_card_update_at?: string | null
          monthly_payment_day?: number | null
          package_name?: string | null
          package_type?: string | null
          paid_months?: number[] | null
          payment_method?: string | null
          registration_date?: string | null
          subscription_reference_code?: string | null
          total_months?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796227201_blog_posts: {
        Row: {
          admin_message: string | null
          author_id: string | null
          author_name: string | null
          author_type: string | null
          content: string | null
          created_at: string | null
          excerpt: string | null
          featured_image: string | null
          id: string | null
          keywords: string | null
          last_refreshed_at: string | null
          published_at: string | null
          refresh_count: number | null
          refresh_note: string | null
          revision_count: number | null
          seo_description: string | null
          seo_title: string | null
          slug: string | null
          specialist_id: string | null
          status: string | null
          title: string | null
          updated_at: string | null
          word_count: number | null
        }
        ComputedFields: never
        Insert: {
          admin_message?: string | null
          author_id?: string | null
          author_name?: string | null
          author_type?: string | null
          content?: string | null
          created_at?: string | null
          excerpt?: string | null
          featured_image?: string | null
          id?: string | null
          keywords?: string | null
          last_refreshed_at?: string | null
          published_at?: string | null
          refresh_count?: number | null
          refresh_note?: string | null
          revision_count?: number | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          specialist_id?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          word_count?: number | null
        }
        Update: {
          admin_message?: string | null
          author_id?: string | null
          author_name?: string | null
          author_type?: string | null
          content?: string | null
          created_at?: string | null
          excerpt?: string | null
          featured_image?: string | null
          id?: string | null
          keywords?: string | null
          last_refreshed_at?: string | null
          published_at?: string | null
          refresh_count?: number | null
          refresh_note?: string | null
          revision_count?: number | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          specialist_id?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          word_count?: number | null
        }
        Relationships: []
      }
      backup_1796227201_client_referrals: {
        Row: {
          client_contact: string | null
          client_name: string | null
          client_surname: string | null
          consultation_type: string | null
          created_at: string | null
          id: string | null
          is_referred: boolean | null
          month: number | null
          notes: string | null
          referral_count: number | null
          referred_at: string | null
          referred_by: string | null
          specialist_id: string | null
          updated_at: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          client_contact?: string | null
          client_name?: string | null
          client_surname?: string | null
          consultation_type?: string | null
          created_at?: string | null
          id?: string | null
          is_referred?: boolean | null
          month?: number | null
          notes?: string | null
          referral_count?: number | null
          referred_at?: string | null
          referred_by?: string | null
          specialist_id?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Update: {
          client_contact?: string | null
          client_name?: string | null
          client_surname?: string | null
          consultation_type?: string | null
          created_at?: string | null
          id?: string | null
          is_referred?: boolean | null
          month?: number | null
          notes?: string | null
          referral_count?: number | null
          referred_at?: string | null
          referred_by?: string | null
          specialist_id?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Relationships: []
      }
      backup_1796227201_orders: {
        Row: {
          amount: number | null
          approved_at: string | null
          approved_by: string | null
          company_name: string | null
          company_tax_no: string | null
          company_tax_office: string | null
          contract_emails_sent: boolean | null
          contract_generated_at: string | null
          contract_ip_address: string | null
          created_at: string | null
          customer_address: string | null
          customer_city: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          customer_tc_no: string | null
          customer_type: string | null
          deleted_at: string | null
          distance_sales_pdf_content: string | null
          id: string | null
          invoice_date: string | null
          invoice_number: string | null
          invoice_sent: boolean | null
          is_first_order: boolean | null
          iyzico_customer_reference_code: string | null
          package_name: string | null
          package_type: string | null
          parent_order_id: string | null
          payment_method: string | null
          payment_status: string | null
          payment_transaction_id: string | null
          pre_info_pdf_content: string | null
          status: string | null
          subscription_month: number | null
          subscription_reference_code: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          approved_at?: string | null
          approved_by?: string | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          contract_emails_sent?: boolean | null
          contract_generated_at?: string | null
          contract_ip_address?: string | null
          created_at?: string | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          deleted_at?: string | null
          distance_sales_pdf_content?: string | null
          id?: string | null
          invoice_date?: string | null
          invoice_number?: string | null
          invoice_sent?: boolean | null
          is_first_order?: boolean | null
          iyzico_customer_reference_code?: string | null
          package_name?: string | null
          package_type?: string | null
          parent_order_id?: string | null
          payment_method?: string | null
          payment_status?: string | null
          payment_transaction_id?: string | null
          pre_info_pdf_content?: string | null
          status?: string | null
          subscription_month?: number | null
          subscription_reference_code?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number | null
          approved_at?: string | null
          approved_by?: string | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          contract_emails_sent?: boolean | null
          contract_generated_at?: string | null
          contract_ip_address?: string | null
          created_at?: string | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          deleted_at?: string | null
          distance_sales_pdf_content?: string | null
          id?: string | null
          invoice_date?: string | null
          invoice_number?: string | null
          invoice_sent?: boolean | null
          is_first_order?: boolean | null
          iyzico_customer_reference_code?: string | null
          package_name?: string | null
          package_type?: string | null
          parent_order_id?: string | null
          payment_method?: string | null
          payment_status?: string | null
          payment_transaction_id?: string | null
          pre_info_pdf_content?: string | null
          status?: string | null
          subscription_month?: number | null
          subscription_reference_code?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796227201_packages: {
        Row: {
          color: string | null
          created_at: string | null
          features: string[] | null
          icon: string | null
          id: string | null
          is_active: boolean | null
          link: string | null
          name: string | null
          original_price: number | null
          package_key: string | null
          popular: boolean | null
          price: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string | null
          features?: string[] | null
          icon?: string | null
          id?: string | null
          is_active?: boolean | null
          link?: string | null
          name?: string | null
          original_price?: number | null
          package_key?: string | null
          popular?: boolean | null
          price?: number | null
          updated_at?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          features?: string[] | null
          icon?: string | null
          id?: string | null
          is_active?: boolean | null
          link?: string | null
          name?: string | null
          original_price?: number | null
          package_key?: string | null
          popular?: boolean | null
          price?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796227201_reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string | null
          rating: number | null
          reviewer_email: string | null
          reviewer_name: string | null
          specialist_id: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string | null
          id?: string | null
          rating?: number | null
          reviewer_email?: string | null
          reviewer_name?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          id?: string | null
          rating?: number | null
          reviewer_email?: string | null
          reviewer_name?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796227201_specialists: {
        Row: {
          address: string | null
          available_days: string[] | null
          available_time_slots: Json | null
          billing_while_passive: boolean | null
          bio: string | null
          certifications: string | null
          city: string | null
          consultation_fee: number | null
          consultation_type: string | null
          created_at: string | null
          education: string | null
          email: string | null
          experience: number | null
          face_to_face_consultation: boolean | null
          faq: string | null
          hospital: string | null
          id: string | null
          interests: string[] | null
          internal_number: string | null
          is_active: boolean | null
          name: string | null
          online_consultation: boolean | null
          package_price: number | null
          payment_day: number | null
          phone: string | null
          profile_picture: string | null
          rating: number | null
          referral_signup_code: string | null
          registration_source: string | null
          reviews_count: number | null
          seo_description: string | null
          seo_keywords: string | null
          seo_title: string | null
          slug: string | null
          specialty: string | null
          university: string | null
          updated_at: string | null
          user_id: string | null
          working_hours_end: string | null
          working_hours_start: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          available_days?: string[] | null
          available_time_slots?: Json | null
          billing_while_passive?: boolean | null
          bio?: string | null
          certifications?: string | null
          city?: string | null
          consultation_fee?: number | null
          consultation_type?: string | null
          created_at?: string | null
          education?: string | null
          email?: string | null
          experience?: number | null
          face_to_face_consultation?: boolean | null
          faq?: string | null
          hospital?: string | null
          id?: string | null
          interests?: string[] | null
          internal_number?: string | null
          is_active?: boolean | null
          name?: string | null
          online_consultation?: boolean | null
          package_price?: number | null
          payment_day?: number | null
          phone?: string | null
          profile_picture?: string | null
          rating?: number | null
          referral_signup_code?: string | null
          registration_source?: string | null
          reviews_count?: number | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          slug?: string | null
          specialty?: string | null
          university?: string | null
          updated_at?: string | null
          user_id?: string | null
          working_hours_end?: string | null
          working_hours_start?: string | null
        }
        Update: {
          address?: string | null
          available_days?: string[] | null
          available_time_slots?: Json | null
          billing_while_passive?: boolean | null
          bio?: string | null
          certifications?: string | null
          city?: string | null
          consultation_fee?: number | null
          consultation_type?: string | null
          created_at?: string | null
          education?: string | null
          email?: string | null
          experience?: number | null
          face_to_face_consultation?: boolean | null
          faq?: string | null
          hospital?: string | null
          id?: string | null
          interests?: string[] | null
          internal_number?: string | null
          is_active?: boolean | null
          name?: string | null
          online_consultation?: boolean | null
          package_price?: number | null
          payment_day?: number | null
          phone?: string | null
          profile_picture?: string | null
          rating?: number | null
          referral_signup_code?: string | null
          registration_source?: string | null
          reviews_count?: number | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          slug?: string | null
          specialty?: string | null
          university?: string | null
          updated_at?: string | null
          user_id?: string | null
          working_hours_end?: string | null
          working_hours_start?: string | null
        }
        Relationships: []
      }
      backup_1796227201_test_questions: {
        Row: {
          created_at: string | null
          id: string | null
          is_required: boolean | null
          options: Json | null
          question_text: string | null
          question_type: string | null
          step_number: number | null
          test_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string | null
          is_required?: boolean | null
          options?: Json | null
          question_text?: string | null
          question_type?: string | null
          step_number?: number | null
          test_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          is_required?: boolean | null
          options?: Json | null
          question_text?: string | null
          question_type?: string | null
          step_number?: number | null
          test_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796227201_test_results: {
        Row: {
          answers: Json | null
          created_at: string | null
          id: string | null
          patient_email: string | null
          patient_name: string | null
          patient_user_id: string | null
          results: Json | null
          specialist_id: string | null
          specialty_area: string | null
          status: string | null
          test_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          id?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_user_id?: string | null
          results?: Json | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          test_id?: string | null
          updated_at?: string | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          id?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_user_id?: string | null
          results?: Json | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          test_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796227201_tests: {
        Row: {
          category: string | null
          content: string | null
          created_at: string | null
          description: string | null
          id: string | null
          image_url: string | null
          is_active: boolean | null
          specialist_id: string | null
          specialty_area: string | null
          status: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          image_url?: string | null
          is_active?: boolean | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          image_url?: string | null
          is_active?: boolean | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796227201_user_profiles: {
        Row: {
          created_at: string | null
          email: string | null
          id: string | null
          is_approved: boolean | null
          name: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email?: string | null
          id?: string | null
          is_approved?: boolean | null
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          id?: string | null
          is_approved?: boolean | null
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      backup_1796313601_appointments: {
        Row: {
          admin_released_at: string | null
          admin_released_by: string | null
          admin_review_required: boolean | null
          appointment_date: string | null
          appointment_time: string | null
          appointment_type: string | null
          consultation_topic: string | null
          created_at: string | null
          created_by_specialist: boolean | null
          id: string | null
          ip_address: string | null
          notes: string | null
          patient_email: string | null
          patient_name: string | null
          patient_phone: string | null
          patient_user_id: string | null
          specialist_id: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_released_at?: string | null
          admin_released_by?: string | null
          admin_review_required?: boolean | null
          appointment_date?: string | null
          appointment_time?: string | null
          appointment_type?: string | null
          consultation_topic?: string | null
          created_at?: string | null
          created_by_specialist?: boolean | null
          id?: string | null
          ip_address?: string | null
          notes?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_phone?: string | null
          patient_user_id?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_released_at?: string | null
          admin_released_by?: string | null
          admin_review_required?: boolean | null
          appointment_date?: string | null
          appointment_time?: string | null
          appointment_type?: string | null
          consultation_topic?: string | null
          created_at?: string | null
          created_by_specialist?: boolean | null
          id?: string | null
          ip_address?: string | null
          notes?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_phone?: string | null
          patient_user_id?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796313601_automatic_orders: {
        Row: {
          amount: number | null
          company_name: string | null
          company_tax_no: string | null
          company_tax_office: string | null
          created_at: string | null
          current_month: number | null
          customer_address: string | null
          customer_city: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          customer_tc_no: string | null
          customer_type: string | null
          id: string | null
          is_active: boolean | null
          iyzico_customer_reference_code: string | null
          last_card_update_at: string | null
          monthly_payment_day: number | null
          package_name: string | null
          package_type: string | null
          paid_months: number[] | null
          payment_method: string | null
          registration_date: string | null
          subscription_reference_code: string | null
          total_months: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          created_at?: string | null
          current_month?: number | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          id?: string | null
          is_active?: boolean | null
          iyzico_customer_reference_code?: string | null
          last_card_update_at?: string | null
          monthly_payment_day?: number | null
          package_name?: string | null
          package_type?: string | null
          paid_months?: number[] | null
          payment_method?: string | null
          registration_date?: string | null
          subscription_reference_code?: string | null
          total_months?: number | null
          updated_at?: string | null
        }
        Update: {
          amount?: number | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          created_at?: string | null
          current_month?: number | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          id?: string | null
          is_active?: boolean | null
          iyzico_customer_reference_code?: string | null
          last_card_update_at?: string | null
          monthly_payment_day?: number | null
          package_name?: string | null
          package_type?: string | null
          paid_months?: number[] | null
          payment_method?: string | null
          registration_date?: string | null
          subscription_reference_code?: string | null
          total_months?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796313601_blog_posts: {
        Row: {
          admin_message: string | null
          author_id: string | null
          author_name: string | null
          author_type: string | null
          content: string | null
          created_at: string | null
          excerpt: string | null
          featured_image: string | null
          id: string | null
          keywords: string | null
          last_refreshed_at: string | null
          published_at: string | null
          refresh_count: number | null
          refresh_note: string | null
          revision_count: number | null
          seo_description: string | null
          seo_title: string | null
          slug: string | null
          specialist_id: string | null
          status: string | null
          title: string | null
          updated_at: string | null
          word_count: number | null
        }
        ComputedFields: never
        Insert: {
          admin_message?: string | null
          author_id?: string | null
          author_name?: string | null
          author_type?: string | null
          content?: string | null
          created_at?: string | null
          excerpt?: string | null
          featured_image?: string | null
          id?: string | null
          keywords?: string | null
          last_refreshed_at?: string | null
          published_at?: string | null
          refresh_count?: number | null
          refresh_note?: string | null
          revision_count?: number | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          specialist_id?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          word_count?: number | null
        }
        Update: {
          admin_message?: string | null
          author_id?: string | null
          author_name?: string | null
          author_type?: string | null
          content?: string | null
          created_at?: string | null
          excerpt?: string | null
          featured_image?: string | null
          id?: string | null
          keywords?: string | null
          last_refreshed_at?: string | null
          published_at?: string | null
          refresh_count?: number | null
          refresh_note?: string | null
          revision_count?: number | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          specialist_id?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          word_count?: number | null
        }
        Relationships: []
      }
      backup_1796313601_client_referrals: {
        Row: {
          client_contact: string | null
          client_name: string | null
          client_surname: string | null
          consultation_type: string | null
          created_at: string | null
          id: string | null
          is_referred: boolean | null
          month: number | null
          notes: string | null
          referral_count: number | null
          referred_at: string | null
          referred_by: string | null
          specialist_id: string | null
          updated_at: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          client_contact?: string | null
          client_name?: string | null
          client_surname?: string | null
          consultation_type?: string | null
          created_at?: string | null
          id?: string | null
          is_referred?: boolean | null
          month?: number | null
          notes?: string | null
          referral_count?: number | null
          referred_at?: string | null
          referred_by?: string | null
          specialist_id?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Update: {
          client_contact?: string | null
          client_name?: string | null
          client_surname?: string | null
          consultation_type?: string | null
          created_at?: string | null
          id?: string | null
          is_referred?: boolean | null
          month?: number | null
          notes?: string | null
          referral_count?: number | null
          referred_at?: string | null
          referred_by?: string | null
          specialist_id?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Relationships: []
      }
      backup_1796313601_orders: {
        Row: {
          amount: number | null
          approved_at: string | null
          approved_by: string | null
          company_name: string | null
          company_tax_no: string | null
          company_tax_office: string | null
          contract_emails_sent: boolean | null
          contract_generated_at: string | null
          contract_ip_address: string | null
          created_at: string | null
          customer_address: string | null
          customer_city: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          customer_tc_no: string | null
          customer_type: string | null
          deleted_at: string | null
          distance_sales_pdf_content: string | null
          id: string | null
          invoice_date: string | null
          invoice_number: string | null
          invoice_sent: boolean | null
          is_first_order: boolean | null
          iyzico_customer_reference_code: string | null
          package_name: string | null
          package_type: string | null
          parent_order_id: string | null
          payment_method: string | null
          payment_status: string | null
          payment_transaction_id: string | null
          pre_info_pdf_content: string | null
          status: string | null
          subscription_month: number | null
          subscription_reference_code: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          approved_at?: string | null
          approved_by?: string | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          contract_emails_sent?: boolean | null
          contract_generated_at?: string | null
          contract_ip_address?: string | null
          created_at?: string | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          deleted_at?: string | null
          distance_sales_pdf_content?: string | null
          id?: string | null
          invoice_date?: string | null
          invoice_number?: string | null
          invoice_sent?: boolean | null
          is_first_order?: boolean | null
          iyzico_customer_reference_code?: string | null
          package_name?: string | null
          package_type?: string | null
          parent_order_id?: string | null
          payment_method?: string | null
          payment_status?: string | null
          payment_transaction_id?: string | null
          pre_info_pdf_content?: string | null
          status?: string | null
          subscription_month?: number | null
          subscription_reference_code?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number | null
          approved_at?: string | null
          approved_by?: string | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          contract_emails_sent?: boolean | null
          contract_generated_at?: string | null
          contract_ip_address?: string | null
          created_at?: string | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          deleted_at?: string | null
          distance_sales_pdf_content?: string | null
          id?: string | null
          invoice_date?: string | null
          invoice_number?: string | null
          invoice_sent?: boolean | null
          is_first_order?: boolean | null
          iyzico_customer_reference_code?: string | null
          package_name?: string | null
          package_type?: string | null
          parent_order_id?: string | null
          payment_method?: string | null
          payment_status?: string | null
          payment_transaction_id?: string | null
          pre_info_pdf_content?: string | null
          status?: string | null
          subscription_month?: number | null
          subscription_reference_code?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796313601_packages: {
        Row: {
          color: string | null
          created_at: string | null
          features: string[] | null
          icon: string | null
          id: string | null
          is_active: boolean | null
          link: string | null
          name: string | null
          original_price: number | null
          package_key: string | null
          popular: boolean | null
          price: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string | null
          features?: string[] | null
          icon?: string | null
          id?: string | null
          is_active?: boolean | null
          link?: string | null
          name?: string | null
          original_price?: number | null
          package_key?: string | null
          popular?: boolean | null
          price?: number | null
          updated_at?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          features?: string[] | null
          icon?: string | null
          id?: string | null
          is_active?: boolean | null
          link?: string | null
          name?: string | null
          original_price?: number | null
          package_key?: string | null
          popular?: boolean | null
          price?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796313601_reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string | null
          rating: number | null
          reviewer_email: string | null
          reviewer_name: string | null
          specialist_id: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string | null
          id?: string | null
          rating?: number | null
          reviewer_email?: string | null
          reviewer_name?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          id?: string | null
          rating?: number | null
          reviewer_email?: string | null
          reviewer_name?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796313601_specialists: {
        Row: {
          address: string | null
          available_days: string[] | null
          available_time_slots: Json | null
          billing_while_passive: boolean | null
          bio: string | null
          certifications: string | null
          city: string | null
          consultation_fee: number | null
          consultation_type: string | null
          created_at: string | null
          education: string | null
          email: string | null
          experience: number | null
          face_to_face_consultation: boolean | null
          faq: string | null
          hospital: string | null
          id: string | null
          interests: string[] | null
          internal_number: string | null
          is_active: boolean | null
          name: string | null
          online_consultation: boolean | null
          package_price: number | null
          payment_day: number | null
          phone: string | null
          profile_picture: string | null
          rating: number | null
          referral_signup_code: string | null
          registration_source: string | null
          reviews_count: number | null
          seo_description: string | null
          seo_keywords: string | null
          seo_title: string | null
          slug: string | null
          specialty: string | null
          university: string | null
          updated_at: string | null
          user_id: string | null
          working_hours_end: string | null
          working_hours_start: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          available_days?: string[] | null
          available_time_slots?: Json | null
          billing_while_passive?: boolean | null
          bio?: string | null
          certifications?: string | null
          city?: string | null
          consultation_fee?: number | null
          consultation_type?: string | null
          created_at?: string | null
          education?: string | null
          email?: string | null
          experience?: number | null
          face_to_face_consultation?: boolean | null
          faq?: string | null
          hospital?: string | null
          id?: string | null
          interests?: string[] | null
          internal_number?: string | null
          is_active?: boolean | null
          name?: string | null
          online_consultation?: boolean | null
          package_price?: number | null
          payment_day?: number | null
          phone?: string | null
          profile_picture?: string | null
          rating?: number | null
          referral_signup_code?: string | null
          registration_source?: string | null
          reviews_count?: number | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          slug?: string | null
          specialty?: string | null
          university?: string | null
          updated_at?: string | null
          user_id?: string | null
          working_hours_end?: string | null
          working_hours_start?: string | null
        }
        Update: {
          address?: string | null
          available_days?: string[] | null
          available_time_slots?: Json | null
          billing_while_passive?: boolean | null
          bio?: string | null
          certifications?: string | null
          city?: string | null
          consultation_fee?: number | null
          consultation_type?: string | null
          created_at?: string | null
          education?: string | null
          email?: string | null
          experience?: number | null
          face_to_face_consultation?: boolean | null
          faq?: string | null
          hospital?: string | null
          id?: string | null
          interests?: string[] | null
          internal_number?: string | null
          is_active?: boolean | null
          name?: string | null
          online_consultation?: boolean | null
          package_price?: number | null
          payment_day?: number | null
          phone?: string | null
          profile_picture?: string | null
          rating?: number | null
          referral_signup_code?: string | null
          registration_source?: string | null
          reviews_count?: number | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          slug?: string | null
          specialty?: string | null
          university?: string | null
          updated_at?: string | null
          user_id?: string | null
          working_hours_end?: string | null
          working_hours_start?: string | null
        }
        Relationships: []
      }
      backup_1796313601_test_questions: {
        Row: {
          created_at: string | null
          id: string | null
          is_required: boolean | null
          options: Json | null
          question_text: string | null
          question_type: string | null
          step_number: number | null
          test_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string | null
          is_required?: boolean | null
          options?: Json | null
          question_text?: string | null
          question_type?: string | null
          step_number?: number | null
          test_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          is_required?: boolean | null
          options?: Json | null
          question_text?: string | null
          question_type?: string | null
          step_number?: number | null
          test_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796313601_test_results: {
        Row: {
          answers: Json | null
          created_at: string | null
          id: string | null
          patient_email: string | null
          patient_name: string | null
          patient_user_id: string | null
          results: Json | null
          specialist_id: string | null
          specialty_area: string | null
          status: string | null
          test_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          id?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_user_id?: string | null
          results?: Json | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          test_id?: string | null
          updated_at?: string | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          id?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_user_id?: string | null
          results?: Json | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          test_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796313601_tests: {
        Row: {
          category: string | null
          content: string | null
          created_at: string | null
          description: string | null
          id: string | null
          image_url: string | null
          is_active: boolean | null
          specialist_id: string | null
          specialty_area: string | null
          status: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          image_url?: string | null
          is_active?: boolean | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          image_url?: string | null
          is_active?: boolean | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796313601_user_profiles: {
        Row: {
          created_at: string | null
          email: string | null
          id: string | null
          is_approved: boolean | null
          name: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email?: string | null
          id?: string | null
          is_approved?: boolean | null
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          id?: string | null
          is_approved?: boolean | null
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      backup_1796400001_appointments: {
        Row: {
          admin_released_at: string | null
          admin_released_by: string | null
          admin_review_required: boolean | null
          appointment_date: string | null
          appointment_time: string | null
          appointment_type: string | null
          consultation_topic: string | null
          created_at: string | null
          created_by_specialist: boolean | null
          id: string | null
          ip_address: string | null
          notes: string | null
          patient_email: string | null
          patient_name: string | null
          patient_phone: string | null
          patient_user_id: string | null
          specialist_id: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_released_at?: string | null
          admin_released_by?: string | null
          admin_review_required?: boolean | null
          appointment_date?: string | null
          appointment_time?: string | null
          appointment_type?: string | null
          consultation_topic?: string | null
          created_at?: string | null
          created_by_specialist?: boolean | null
          id?: string | null
          ip_address?: string | null
          notes?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_phone?: string | null
          patient_user_id?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_released_at?: string | null
          admin_released_by?: string | null
          admin_review_required?: boolean | null
          appointment_date?: string | null
          appointment_time?: string | null
          appointment_type?: string | null
          consultation_topic?: string | null
          created_at?: string | null
          created_by_specialist?: boolean | null
          id?: string | null
          ip_address?: string | null
          notes?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_phone?: string | null
          patient_user_id?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796400001_automatic_orders: {
        Row: {
          amount: number | null
          company_name: string | null
          company_tax_no: string | null
          company_tax_office: string | null
          created_at: string | null
          current_month: number | null
          customer_address: string | null
          customer_city: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          customer_tc_no: string | null
          customer_type: string | null
          id: string | null
          is_active: boolean | null
          iyzico_customer_reference_code: string | null
          last_card_update_at: string | null
          monthly_payment_day: number | null
          package_name: string | null
          package_type: string | null
          paid_months: number[] | null
          payment_method: string | null
          registration_date: string | null
          subscription_reference_code: string | null
          total_months: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          created_at?: string | null
          current_month?: number | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          id?: string | null
          is_active?: boolean | null
          iyzico_customer_reference_code?: string | null
          last_card_update_at?: string | null
          monthly_payment_day?: number | null
          package_name?: string | null
          package_type?: string | null
          paid_months?: number[] | null
          payment_method?: string | null
          registration_date?: string | null
          subscription_reference_code?: string | null
          total_months?: number | null
          updated_at?: string | null
        }
        Update: {
          amount?: number | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          created_at?: string | null
          current_month?: number | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          id?: string | null
          is_active?: boolean | null
          iyzico_customer_reference_code?: string | null
          last_card_update_at?: string | null
          monthly_payment_day?: number | null
          package_name?: string | null
          package_type?: string | null
          paid_months?: number[] | null
          payment_method?: string | null
          registration_date?: string | null
          subscription_reference_code?: string | null
          total_months?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796400001_blog_posts: {
        Row: {
          admin_message: string | null
          author_id: string | null
          author_name: string | null
          author_type: string | null
          content: string | null
          created_at: string | null
          excerpt: string | null
          featured_image: string | null
          id: string | null
          keywords: string | null
          last_refreshed_at: string | null
          published_at: string | null
          refresh_count: number | null
          refresh_note: string | null
          revision_count: number | null
          seo_description: string | null
          seo_title: string | null
          slug: string | null
          specialist_id: string | null
          status: string | null
          title: string | null
          updated_at: string | null
          word_count: number | null
        }
        ComputedFields: never
        Insert: {
          admin_message?: string | null
          author_id?: string | null
          author_name?: string | null
          author_type?: string | null
          content?: string | null
          created_at?: string | null
          excerpt?: string | null
          featured_image?: string | null
          id?: string | null
          keywords?: string | null
          last_refreshed_at?: string | null
          published_at?: string | null
          refresh_count?: number | null
          refresh_note?: string | null
          revision_count?: number | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          specialist_id?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          word_count?: number | null
        }
        Update: {
          admin_message?: string | null
          author_id?: string | null
          author_name?: string | null
          author_type?: string | null
          content?: string | null
          created_at?: string | null
          excerpt?: string | null
          featured_image?: string | null
          id?: string | null
          keywords?: string | null
          last_refreshed_at?: string | null
          published_at?: string | null
          refresh_count?: number | null
          refresh_note?: string | null
          revision_count?: number | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          specialist_id?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          word_count?: number | null
        }
        Relationships: []
      }
      backup_1796400001_client_referrals: {
        Row: {
          client_contact: string | null
          client_name: string | null
          client_surname: string | null
          consultation_type: string | null
          created_at: string | null
          id: string | null
          is_referred: boolean | null
          month: number | null
          notes: string | null
          referral_count: number | null
          referred_at: string | null
          referred_by: string | null
          specialist_id: string | null
          updated_at: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          client_contact?: string | null
          client_name?: string | null
          client_surname?: string | null
          consultation_type?: string | null
          created_at?: string | null
          id?: string | null
          is_referred?: boolean | null
          month?: number | null
          notes?: string | null
          referral_count?: number | null
          referred_at?: string | null
          referred_by?: string | null
          specialist_id?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Update: {
          client_contact?: string | null
          client_name?: string | null
          client_surname?: string | null
          consultation_type?: string | null
          created_at?: string | null
          id?: string | null
          is_referred?: boolean | null
          month?: number | null
          notes?: string | null
          referral_count?: number | null
          referred_at?: string | null
          referred_by?: string | null
          specialist_id?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Relationships: []
      }
      backup_1796400001_orders: {
        Row: {
          amount: number | null
          approved_at: string | null
          approved_by: string | null
          company_name: string | null
          company_tax_no: string | null
          company_tax_office: string | null
          contract_emails_sent: boolean | null
          contract_generated_at: string | null
          contract_ip_address: string | null
          created_at: string | null
          customer_address: string | null
          customer_city: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          customer_tc_no: string | null
          customer_type: string | null
          deleted_at: string | null
          distance_sales_pdf_content: string | null
          id: string | null
          invoice_date: string | null
          invoice_number: string | null
          invoice_sent: boolean | null
          is_first_order: boolean | null
          iyzico_customer_reference_code: string | null
          package_name: string | null
          package_type: string | null
          parent_order_id: string | null
          payment_method: string | null
          payment_status: string | null
          payment_transaction_id: string | null
          pre_info_pdf_content: string | null
          status: string | null
          subscription_month: number | null
          subscription_reference_code: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          approved_at?: string | null
          approved_by?: string | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          contract_emails_sent?: boolean | null
          contract_generated_at?: string | null
          contract_ip_address?: string | null
          created_at?: string | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          deleted_at?: string | null
          distance_sales_pdf_content?: string | null
          id?: string | null
          invoice_date?: string | null
          invoice_number?: string | null
          invoice_sent?: boolean | null
          is_first_order?: boolean | null
          iyzico_customer_reference_code?: string | null
          package_name?: string | null
          package_type?: string | null
          parent_order_id?: string | null
          payment_method?: string | null
          payment_status?: string | null
          payment_transaction_id?: string | null
          pre_info_pdf_content?: string | null
          status?: string | null
          subscription_month?: number | null
          subscription_reference_code?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number | null
          approved_at?: string | null
          approved_by?: string | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          contract_emails_sent?: boolean | null
          contract_generated_at?: string | null
          contract_ip_address?: string | null
          created_at?: string | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          deleted_at?: string | null
          distance_sales_pdf_content?: string | null
          id?: string | null
          invoice_date?: string | null
          invoice_number?: string | null
          invoice_sent?: boolean | null
          is_first_order?: boolean | null
          iyzico_customer_reference_code?: string | null
          package_name?: string | null
          package_type?: string | null
          parent_order_id?: string | null
          payment_method?: string | null
          payment_status?: string | null
          payment_transaction_id?: string | null
          pre_info_pdf_content?: string | null
          status?: string | null
          subscription_month?: number | null
          subscription_reference_code?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796400001_packages: {
        Row: {
          color: string | null
          created_at: string | null
          features: string[] | null
          icon: string | null
          id: string | null
          is_active: boolean | null
          link: string | null
          name: string | null
          original_price: number | null
          package_key: string | null
          popular: boolean | null
          price: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string | null
          features?: string[] | null
          icon?: string | null
          id?: string | null
          is_active?: boolean | null
          link?: string | null
          name?: string | null
          original_price?: number | null
          package_key?: string | null
          popular?: boolean | null
          price?: number | null
          updated_at?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          features?: string[] | null
          icon?: string | null
          id?: string | null
          is_active?: boolean | null
          link?: string | null
          name?: string | null
          original_price?: number | null
          package_key?: string | null
          popular?: boolean | null
          price?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796400001_reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string | null
          rating: number | null
          reviewer_email: string | null
          reviewer_name: string | null
          specialist_id: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string | null
          id?: string | null
          rating?: number | null
          reviewer_email?: string | null
          reviewer_name?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          id?: string | null
          rating?: number | null
          reviewer_email?: string | null
          reviewer_name?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796400001_specialists: {
        Row: {
          address: string | null
          available_days: string[] | null
          available_time_slots: Json | null
          billing_while_passive: boolean | null
          bio: string | null
          certifications: string | null
          city: string | null
          consultation_fee: number | null
          consultation_type: string | null
          created_at: string | null
          education: string | null
          email: string | null
          experience: number | null
          face_to_face_consultation: boolean | null
          faq: string | null
          hospital: string | null
          id: string | null
          interests: string[] | null
          internal_number: string | null
          is_active: boolean | null
          name: string | null
          online_consultation: boolean | null
          package_price: number | null
          payment_day: number | null
          phone: string | null
          profile_picture: string | null
          rating: number | null
          referral_signup_code: string | null
          registration_source: string | null
          reviews_count: number | null
          seo_description: string | null
          seo_keywords: string | null
          seo_title: string | null
          slug: string | null
          specialty: string | null
          university: string | null
          updated_at: string | null
          user_id: string | null
          working_hours_end: string | null
          working_hours_start: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          available_days?: string[] | null
          available_time_slots?: Json | null
          billing_while_passive?: boolean | null
          bio?: string | null
          certifications?: string | null
          city?: string | null
          consultation_fee?: number | null
          consultation_type?: string | null
          created_at?: string | null
          education?: string | null
          email?: string | null
          experience?: number | null
          face_to_face_consultation?: boolean | null
          faq?: string | null
          hospital?: string | null
          id?: string | null
          interests?: string[] | null
          internal_number?: string | null
          is_active?: boolean | null
          name?: string | null
          online_consultation?: boolean | null
          package_price?: number | null
          payment_day?: number | null
          phone?: string | null
          profile_picture?: string | null
          rating?: number | null
          referral_signup_code?: string | null
          registration_source?: string | null
          reviews_count?: number | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          slug?: string | null
          specialty?: string | null
          university?: string | null
          updated_at?: string | null
          user_id?: string | null
          working_hours_end?: string | null
          working_hours_start?: string | null
        }
        Update: {
          address?: string | null
          available_days?: string[] | null
          available_time_slots?: Json | null
          billing_while_passive?: boolean | null
          bio?: string | null
          certifications?: string | null
          city?: string | null
          consultation_fee?: number | null
          consultation_type?: string | null
          created_at?: string | null
          education?: string | null
          email?: string | null
          experience?: number | null
          face_to_face_consultation?: boolean | null
          faq?: string | null
          hospital?: string | null
          id?: string | null
          interests?: string[] | null
          internal_number?: string | null
          is_active?: boolean | null
          name?: string | null
          online_consultation?: boolean | null
          package_price?: number | null
          payment_day?: number | null
          phone?: string | null
          profile_picture?: string | null
          rating?: number | null
          referral_signup_code?: string | null
          registration_source?: string | null
          reviews_count?: number | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          slug?: string | null
          specialty?: string | null
          university?: string | null
          updated_at?: string | null
          user_id?: string | null
          working_hours_end?: string | null
          working_hours_start?: string | null
        }
        Relationships: []
      }
      backup_1796400001_test_questions: {
        Row: {
          created_at: string | null
          id: string | null
          is_required: boolean | null
          options: Json | null
          question_text: string | null
          question_type: string | null
          step_number: number | null
          test_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string | null
          is_required?: boolean | null
          options?: Json | null
          question_text?: string | null
          question_type?: string | null
          step_number?: number | null
          test_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          is_required?: boolean | null
          options?: Json | null
          question_text?: string | null
          question_type?: string | null
          step_number?: number | null
          test_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796400001_test_results: {
        Row: {
          answers: Json | null
          created_at: string | null
          id: string | null
          patient_email: string | null
          patient_name: string | null
          patient_user_id: string | null
          results: Json | null
          specialist_id: string | null
          specialty_area: string | null
          status: string | null
          test_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          id?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_user_id?: string | null
          results?: Json | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          test_id?: string | null
          updated_at?: string | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          id?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_user_id?: string | null
          results?: Json | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          test_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796400001_tests: {
        Row: {
          category: string | null
          content: string | null
          created_at: string | null
          description: string | null
          id: string | null
          image_url: string | null
          is_active: boolean | null
          specialist_id: string | null
          specialty_area: string | null
          status: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          image_url?: string | null
          is_active?: boolean | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          image_url?: string | null
          is_active?: boolean | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796400001_user_profiles: {
        Row: {
          created_at: string | null
          email: string | null
          id: string | null
          is_approved: boolean | null
          name: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email?: string | null
          id?: string | null
          is_approved?: boolean | null
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          id?: string | null
          is_approved?: boolean | null
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      backup_1796486401_appointments: {
        Row: {
          admin_released_at: string | null
          admin_released_by: string | null
          admin_review_required: boolean | null
          appointment_date: string | null
          appointment_time: string | null
          appointment_type: string | null
          consultation_topic: string | null
          created_at: string | null
          created_by_specialist: boolean | null
          id: string | null
          ip_address: string | null
          notes: string | null
          patient_email: string | null
          patient_name: string | null
          patient_phone: string | null
          patient_user_id: string | null
          specialist_id: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          admin_released_at?: string | null
          admin_released_by?: string | null
          admin_review_required?: boolean | null
          appointment_date?: string | null
          appointment_time?: string | null
          appointment_type?: string | null
          consultation_topic?: string | null
          created_at?: string | null
          created_by_specialist?: boolean | null
          id?: string | null
          ip_address?: string | null
          notes?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_phone?: string | null
          patient_user_id?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          admin_released_at?: string | null
          admin_released_by?: string | null
          admin_review_required?: boolean | null
          appointment_date?: string | null
          appointment_time?: string | null
          appointment_type?: string | null
          consultation_topic?: string | null
          created_at?: string | null
          created_by_specialist?: boolean | null
          id?: string | null
          ip_address?: string | null
          notes?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_phone?: string | null
          patient_user_id?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796486401_automatic_orders: {
        Row: {
          amount: number | null
          company_name: string | null
          company_tax_no: string | null
          company_tax_office: string | null
          created_at: string | null
          current_month: number | null
          customer_address: string | null
          customer_city: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          customer_tc_no: string | null
          customer_type: string | null
          id: string | null
          is_active: boolean | null
          iyzico_customer_reference_code: string | null
          last_card_update_at: string | null
          monthly_payment_day: number | null
          package_name: string | null
          package_type: string | null
          paid_months: number[] | null
          payment_method: string | null
          registration_date: string | null
          subscription_reference_code: string | null
          total_months: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          created_at?: string | null
          current_month?: number | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          id?: string | null
          is_active?: boolean | null
          iyzico_customer_reference_code?: string | null
          last_card_update_at?: string | null
          monthly_payment_day?: number | null
          package_name?: string | null
          package_type?: string | null
          paid_months?: number[] | null
          payment_method?: string | null
          registration_date?: string | null
          subscription_reference_code?: string | null
          total_months?: number | null
          updated_at?: string | null
        }
        Update: {
          amount?: number | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          created_at?: string | null
          current_month?: number | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          id?: string | null
          is_active?: boolean | null
          iyzico_customer_reference_code?: string | null
          last_card_update_at?: string | null
          monthly_payment_day?: number | null
          package_name?: string | null
          package_type?: string | null
          paid_months?: number[] | null
          payment_method?: string | null
          registration_date?: string | null
          subscription_reference_code?: string | null
          total_months?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796486401_blog_posts: {
        Row: {
          admin_message: string | null
          author_id: string | null
          author_name: string | null
          author_type: string | null
          content: string | null
          created_at: string | null
          excerpt: string | null
          featured_image: string | null
          id: string | null
          keywords: string | null
          last_refreshed_at: string | null
          published_at: string | null
          refresh_count: number | null
          refresh_note: string | null
          revision_count: number | null
          seo_description: string | null
          seo_title: string | null
          slug: string | null
          specialist_id: string | null
          status: string | null
          title: string | null
          updated_at: string | null
          word_count: number | null
        }
        ComputedFields: never
        Insert: {
          admin_message?: string | null
          author_id?: string | null
          author_name?: string | null
          author_type?: string | null
          content?: string | null
          created_at?: string | null
          excerpt?: string | null
          featured_image?: string | null
          id?: string | null
          keywords?: string | null
          last_refreshed_at?: string | null
          published_at?: string | null
          refresh_count?: number | null
          refresh_note?: string | null
          revision_count?: number | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          specialist_id?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          word_count?: number | null
        }
        Update: {
          admin_message?: string | null
          author_id?: string | null
          author_name?: string | null
          author_type?: string | null
          content?: string | null
          created_at?: string | null
          excerpt?: string | null
          featured_image?: string | null
          id?: string | null
          keywords?: string | null
          last_refreshed_at?: string | null
          published_at?: string | null
          refresh_count?: number | null
          refresh_note?: string | null
          revision_count?: number | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string | null
          specialist_id?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
          word_count?: number | null
        }
        Relationships: []
      }
      backup_1796486401_client_referrals: {
        Row: {
          client_contact: string | null
          client_name: string | null
          client_surname: string | null
          consultation_type: string | null
          created_at: string | null
          id: string | null
          is_referred: boolean | null
          month: number | null
          notes: string | null
          referral_count: number | null
          referred_at: string | null
          referred_by: string | null
          specialist_id: string | null
          updated_at: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          client_contact?: string | null
          client_name?: string | null
          client_surname?: string | null
          consultation_type?: string | null
          created_at?: string | null
          id?: string | null
          is_referred?: boolean | null
          month?: number | null
          notes?: string | null
          referral_count?: number | null
          referred_at?: string | null
          referred_by?: string | null
          specialist_id?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Update: {
          client_contact?: string | null
          client_name?: string | null
          client_surname?: string | null
          consultation_type?: string | null
          created_at?: string | null
          id?: string | null
          is_referred?: boolean | null
          month?: number | null
          notes?: string | null
          referral_count?: number | null
          referred_at?: string | null
          referred_by?: string | null
          specialist_id?: string | null
          updated_at?: string | null
          year?: number | null
        }
        Relationships: []
      }
      backup_1796486401_orders: {
        Row: {
          amount: number | null
          approved_at: string | null
          approved_by: string | null
          company_name: string | null
          company_tax_no: string | null
          company_tax_office: string | null
          contract_emails_sent: boolean | null
          contract_generated_at: string | null
          contract_ip_address: string | null
          created_at: string | null
          customer_address: string | null
          customer_city: string | null
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          customer_tc_no: string | null
          customer_type: string | null
          deleted_at: string | null
          distance_sales_pdf_content: string | null
          id: string | null
          invoice_date: string | null
          invoice_number: string | null
          invoice_sent: boolean | null
          is_first_order: boolean | null
          iyzico_customer_reference_code: string | null
          package_name: string | null
          package_type: string | null
          parent_order_id: string | null
          payment_method: string | null
          payment_status: string | null
          payment_transaction_id: string | null
          pre_info_pdf_content: string | null
          status: string | null
          subscription_month: number | null
          subscription_reference_code: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          approved_at?: string | null
          approved_by?: string | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          contract_emails_sent?: boolean | null
          contract_generated_at?: string | null
          contract_ip_address?: string | null
          created_at?: string | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          deleted_at?: string | null
          distance_sales_pdf_content?: string | null
          id?: string | null
          invoice_date?: string | null
          invoice_number?: string | null
          invoice_sent?: boolean | null
          is_first_order?: boolean | null
          iyzico_customer_reference_code?: string | null
          package_name?: string | null
          package_type?: string | null
          parent_order_id?: string | null
          payment_method?: string | null
          payment_status?: string | null
          payment_transaction_id?: string | null
          pre_info_pdf_content?: string | null
          status?: string | null
          subscription_month?: number | null
          subscription_reference_code?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number | null
          approved_at?: string | null
          approved_by?: string | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          contract_emails_sent?: boolean | null
          contract_generated_at?: string | null
          contract_ip_address?: string | null
          created_at?: string | null
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string | null
          deleted_at?: string | null
          distance_sales_pdf_content?: string | null
          id?: string | null
          invoice_date?: string | null
          invoice_number?: string | null
          invoice_sent?: boolean | null
          is_first_order?: boolean | null
          iyzico_customer_reference_code?: string | null
          package_name?: string | null
          package_type?: string | null
          parent_order_id?: string | null
          payment_method?: string | null
          payment_status?: string | null
          payment_transaction_id?: string | null
          pre_info_pdf_content?: string | null
          status?: string | null
          subscription_month?: number | null
          subscription_reference_code?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796486401_packages: {
        Row: {
          color: string | null
          created_at: string | null
          features: string[] | null
          icon: string | null
          id: string | null
          is_active: boolean | null
          link: string | null
          name: string | null
          original_price: number | null
          package_key: string | null
          popular: boolean | null
          price: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string | null
          features?: string[] | null
          icon?: string | null
          id?: string | null
          is_active?: boolean | null
          link?: string | null
          name?: string | null
          original_price?: number | null
          package_key?: string | null
          popular?: boolean | null
          price?: number | null
          updated_at?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          features?: string[] | null
          icon?: string | null
          id?: string | null
          is_active?: boolean | null
          link?: string | null
          name?: string | null
          original_price?: number | null
          package_key?: string | null
          popular?: boolean | null
          price?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796486401_reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string | null
          rating: number | null
          reviewer_email: string | null
          reviewer_name: string | null
          specialist_id: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string | null
          id?: string | null
          rating?: number | null
          reviewer_email?: string | null
          reviewer_name?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          id?: string | null
          rating?: number | null
          reviewer_email?: string | null
          reviewer_name?: string | null
          specialist_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796486401_specialists: {
        Row: {
          address: string | null
          available_days: string[] | null
          available_time_slots: Json | null
          billing_while_passive: boolean | null
          bio: string | null
          certifications: string | null
          city: string | null
          consultation_fee: number | null
          consultation_type: string | null
          created_at: string | null
          education: string | null
          email: string | null
          experience: number | null
          face_to_face_consultation: boolean | null
          faq: string | null
          hospital: string | null
          id: string | null
          interests: string[] | null
          internal_number: string | null
          is_active: boolean | null
          name: string | null
          online_consultation: boolean | null
          package_price: number | null
          payment_day: number | null
          phone: string | null
          profile_only: boolean | null
          profile_picture: string | null
          rating: number | null
          referral_signup_code: string | null
          registration_source: string | null
          reviews_count: number | null
          seo_description: string | null
          seo_keywords: string | null
          seo_title: string | null
          slug: string | null
          specialty: string | null
          university: string | null
          updated_at: string | null
          user_id: string | null
          working_hours_end: string | null
          working_hours_start: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          available_days?: string[] | null
          available_time_slots?: Json | null
          billing_while_passive?: boolean | null
          bio?: string | null
          certifications?: string | null
          city?: string | null
          consultation_fee?: number | null
          consultation_type?: string | null
          created_at?: string | null
          education?: string | null
          email?: string | null
          experience?: number | null
          face_to_face_consultation?: boolean | null
          faq?: string | null
          hospital?: string | null
          id?: string | null
          interests?: string[] | null
          internal_number?: string | null
          is_active?: boolean | null
          name?: string | null
          online_consultation?: boolean | null
          package_price?: number | null
          payment_day?: number | null
          phone?: string | null
          profile_only?: boolean | null
          profile_picture?: string | null
          rating?: number | null
          referral_signup_code?: string | null
          registration_source?: string | null
          reviews_count?: number | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          slug?: string | null
          specialty?: string | null
          university?: string | null
          updated_at?: string | null
          user_id?: string | null
          working_hours_end?: string | null
          working_hours_start?: string | null
        }
        Update: {
          address?: string | null
          available_days?: string[] | null
          available_time_slots?: Json | null
          billing_while_passive?: boolean | null
          bio?: string | null
          certifications?: string | null
          city?: string | null
          consultation_fee?: number | null
          consultation_type?: string | null
          created_at?: string | null
          education?: string | null
          email?: string | null
          experience?: number | null
          face_to_face_consultation?: boolean | null
          faq?: string | null
          hospital?: string | null
          id?: string | null
          interests?: string[] | null
          internal_number?: string | null
          is_active?: boolean | null
          name?: string | null
          online_consultation?: boolean | null
          package_price?: number | null
          payment_day?: number | null
          phone?: string | null
          profile_only?: boolean | null
          profile_picture?: string | null
          rating?: number | null
          referral_signup_code?: string | null
          registration_source?: string | null
          reviews_count?: number | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          slug?: string | null
          specialty?: string | null
          university?: string | null
          updated_at?: string | null
          user_id?: string | null
          working_hours_end?: string | null
          working_hours_start?: string | null
        }
        Relationships: []
      }
      backup_1796486401_test_questions: {
        Row: {
          created_at: string | null
          id: string | null
          is_required: boolean | null
          options: Json | null
          question_text: string | null
          question_type: string | null
          step_number: number | null
          test_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string | null
          is_required?: boolean | null
          options?: Json | null
          question_text?: string | null
          question_type?: string | null
          step_number?: number | null
          test_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string | null
          is_required?: boolean | null
          options?: Json | null
          question_text?: string | null
          question_type?: string | null
          step_number?: number | null
          test_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796486401_test_results: {
        Row: {
          answers: Json | null
          created_at: string | null
          id: string | null
          patient_email: string | null
          patient_name: string | null
          patient_user_id: string | null
          results: Json | null
          specialist_id: string | null
          specialty_area: string | null
          status: string | null
          test_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: Json | null
          created_at?: string | null
          id?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_user_id?: string | null
          results?: Json | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          test_id?: string | null
          updated_at?: string | null
        }
        Update: {
          answers?: Json | null
          created_at?: string | null
          id?: string | null
          patient_email?: string | null
          patient_name?: string | null
          patient_user_id?: string | null
          results?: Json | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          test_id?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796486401_tests: {
        Row: {
          category: string | null
          content: string | null
          created_at: string | null
          description: string | null
          id: string | null
          image_url: string | null
          is_active: boolean | null
          specialist_id: string | null
          specialty_area: string | null
          status: string | null
          title: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          image_url?: string | null
          is_active?: boolean | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          id?: string | null
          image_url?: string | null
          is_active?: boolean | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      backup_1796486401_user_profiles: {
        Row: {
          created_at: string | null
          email: string | null
          id: string | null
          is_approved: boolean | null
          name: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email?: string | null
          id?: string | null
          is_approved?: boolean | null
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          id?: string | null
          is_approved?: boolean | null
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      bank_legacy_paid_orders: {
        Row: {
          order_id: string
        }
        ComputedFields: never
        Insert: {
          order_id: string
        }
        Update: {
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_legacy_paid_orders_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_transfer_notifications: {
        Row: {
          amount: number | null
          amount_diff: number | null
          created_at: string
          currency: string | null
          id: string
          match_candidates: Json | null
          match_method: string | null
          matched_at: string | null
          matched_by: string | null
          matched_order_id: string | null
          notes: string | null
          raw_body: string | null
          raw_from: string | null
          raw_subject: string | null
          sender_name: string
          sender_name_normalized: string
          status: string
          transfer_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          amount_diff?: number | null
          created_at?: string
          currency?: string | null
          id?: string
          match_candidates?: Json | null
          match_method?: string | null
          matched_at?: string | null
          matched_by?: string | null
          matched_order_id?: string | null
          notes?: string | null
          raw_body?: string | null
          raw_from?: string | null
          raw_subject?: string | null
          sender_name: string
          sender_name_normalized: string
          status?: string
          transfer_date?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number | null
          amount_diff?: number | null
          created_at?: string
          currency?: string | null
          id?: string
          match_candidates?: Json | null
          match_method?: string | null
          matched_at?: string | null
          matched_by?: string | null
          matched_order_id?: string | null
          notes?: string | null
          raw_body?: string | null
          raw_from?: string | null
          raw_subject?: string | null
          sender_name?: string
          sender_name_normalized?: string
          status?: string
          transfer_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_transfer_notifications_matched_order_id_fkey"
            columns: ["matched_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_transfer_verifications: {
        Row: {
          amount: number
          bank_reference: string
          id: string
          order_id: string
          specialist_id: string
          statement_checked: boolean
          verified_at: string
          verified_by: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          bank_reference: string
          id?: string
          order_id: string
          specialist_id: string
          statement_checked: boolean
          verified_at?: string
          verified_by: string
        }
        Update: {
          amount?: number
          bank_reference?: string
          id?: string
          order_id?: string
          specialist_id?: string
          statement_checked?: boolean
          verified_at?: string
          verified_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_transfer_verifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_transfer_verifications_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_transfer_verifications_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      blocked_visitors: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          ip_address: string | null
          phone: string | null
          reason: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          ip_address?: string | null
          phone?: string | null
          reason?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          ip_address?: string | null
          phone?: string | null
          reason?: string | null
        }
        Relationships: []
      }
      blog_categories: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      blog_checklist_backup: {
        Row: {
          backed_up_at: string | null
          content: string | null
          id: string | null
          slug: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          content?: string | null
          id?: string | null
          slug?: string | null
        }
        Update: {
          backed_up_at?: string | null
          content?: string | null
          id?: string | null
          slug?: string | null
        }
        Relationships: []
      }
      blog_notifications: {
        Row: {
          blog_post_id: string
          created_at: string
          id: string
          read: boolean
          slug: string
          specialist_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blog_post_id: string
          created_at?: string
          id?: string
          read?: boolean
          slug: string
          specialist_id: string
          title: string
          updated_at?: string
        }
        Update: {
          blog_post_id?: string
          created_at?: string
          id?: string
          read?: boolean
          slug?: string
          specialist_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_notifications_blog_post_id_fkey"
            columns: ["blog_post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_notifications_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_notifications_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_post_categories: {
        Row: {
          category_id: string | null
          id: string
          post_id: string | null
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          id?: string
          post_id?: string | null
        }
        Update: {
          category_id?: string | null
          id?: string
          post_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "blog_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_post_categories_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          admin_message: string | null
          author_id: string | null
          author_name: string
          author_type: string
          content: string
          created_at: string
          excerpt: string | null
          featured_image: string | null
          id: string
          keywords: string | null
          last_refreshed_at: string | null
          published_at: string | null
          refresh_count: number
          refresh_note: string | null
          revision_count: number | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          specialist_id: string | null
          status: string
          title: string
          updated_at: string
          word_count: number | null
        }
        ComputedFields: never
        Insert: {
          admin_message?: string | null
          author_id?: string | null
          author_name: string
          author_type?: string
          content: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          keywords?: string | null
          last_refreshed_at?: string | null
          published_at?: string | null
          refresh_count?: number
          refresh_note?: string | null
          revision_count?: number | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          specialist_id?: string | null
          status?: string
          title: string
          updated_at?: string
          word_count?: number | null
        }
        Update: {
          admin_message?: string | null
          author_id?: string | null
          author_name?: string
          author_type?: string
          content?: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          keywords?: string | null
          last_refreshed_at?: string | null
          published_at?: string | null
          refresh_count?: number
          refresh_note?: string | null
          revision_count?: number | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          specialist_id?: string | null
          status?: string
          title?: string
          updated_at?: string
          word_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_posts_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_posts_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      blogs: {
        Row: {
          author_name: string | null
          content: string
          created_at: string
          excerpt: string | null
          featured_image: string | null
          id: string
          meta_description: string | null
          meta_title: string | null
          slug: string
          status: string | null
          tags: string[] | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string | null
          content: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          slug: string
          status?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          author_name?: string | null
          content?: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          slug?: string
          status?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      brevo_email_logs: {
        Row: {
          brevo_message_id: string | null
          created_at: string
          error_message: string | null
          id: string
          metadata: Json | null
          recipient_email: string
          recipient_name: string | null
          sender_email: string
          status: string
          subject: string
          template_name: string | null
        }
        ComputedFields: never
        Insert: {
          brevo_message_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          metadata?: Json | null
          recipient_email: string
          recipient_name?: string | null
          sender_email?: string
          status?: string
          subject: string
          template_name?: string | null
        }
        Update: {
          brevo_message_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          metadata?: Json | null
          recipient_email?: string
          recipient_name?: string | null
          sender_email?: string
          status?: string
          subject?: string
          template_name?: string | null
        }
        Relationships: []
      }
      calendar_notes: {
        Row: {
          created_at: string
          id: string
          note: string
          specialist_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          note?: string
          specialist_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string
          specialist_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calendar_notes_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: true
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_notes_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: true
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      call_reports: {
        Row: {
          created_at: string
          created_by: string | null
          danisan_acmadi: number | null
          danisan_vazgecti: number | null
          danisan_yanlis: number | null
          danisan_yonlendirme: number | null
          danisma_acmadi: number | null
          danisma_bilgi_verildi: number | null
          danisma_eski_bilgilendirme: number
          danisma_kayit: number | null
          employee_name: string
          id: string
          report_date: string
          report_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          danisan_acmadi?: number | null
          danisan_vazgecti?: number | null
          danisan_yanlis?: number | null
          danisan_yonlendirme?: number | null
          danisma_acmadi?: number | null
          danisma_bilgi_verildi?: number | null
          danisma_eski_bilgilendirme?: number
          danisma_kayit?: number | null
          employee_name: string
          id?: string
          report_date: string
          report_type: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          danisan_acmadi?: number | null
          danisan_vazgecti?: number | null
          danisan_yanlis?: number | null
          danisan_yonlendirme?: number | null
          danisma_acmadi?: number | null
          danisma_bilgi_verildi?: number | null
          danisma_eski_bilgilendirme?: number
          danisma_kayit?: number | null
          employee_name?: string
          id?: string
          report_date?: string
          report_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      cancellation_fees: {
        Row: {
          amount: number | null
          charge_result: string | null
          charge_status: string | null
          charged_at: string | null
          charged_by: string | null
          created_at: string
          customer_email: string | null
          customer_name: string
          customer_phone: string | null
          customer_tc_no: string | null
          deleted_from_user_id: string | null
          id: string
          legal_evidence_id: string | null
          notes: string | null
          specialist_id: string | null
          subscription_reference_code: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          charge_result?: string | null
          charge_status?: string | null
          charged_at?: string | null
          charged_by?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name: string
          customer_phone?: string | null
          customer_tc_no?: string | null
          deleted_from_user_id?: string | null
          id?: string
          legal_evidence_id?: string | null
          notes?: string | null
          specialist_id?: string | null
          subscription_reference_code?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number | null
          charge_result?: string | null
          charge_status?: string | null
          charged_at?: string | null
          charged_by?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string | null
          customer_tc_no?: string | null
          deleted_from_user_id?: string | null
          id?: string
          legal_evidence_id?: string | null
          notes?: string | null
          specialist_id?: string | null
          subscription_reference_code?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      career_applications: {
        Row: {
          admin_notes: string | null
          cover_letter: string | null
          created_at: string
          cv_filename: string | null
          email: string
          full_name: string
          id: string
          phone: string
          position: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          cover_letter?: string | null
          created_at?: string
          cv_filename?: string | null
          email: string
          full_name: string
          id?: string
          phone: string
          position?: string
          status?: string
          updated_at?: string
        }
        Update: {
          admin_notes?: string | null
          cover_letter?: string | null
          created_at?: string
          cv_filename?: string | null
          email?: string
          full_name?: string
          id?: string
          phone?: string
          position?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      client_referral_notes: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          note: string
          referral_id: string
          specialist_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          note: string
          referral_id: string
          specialist_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          note?: string
          referral_id?: string
          specialist_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_referral_notes_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "client_referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      client_referrals: {
        Row: {
          client_contact: string | null
          client_name: string | null
          client_surname: string | null
          consultation_type: string | null
          created_at: string
          id: string
          is_referred: boolean
          month: number
          notes: string | null
          referral_count: number
          referred_at: string | null
          referred_by: string | null
          specialist_id: string
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          client_contact?: string | null
          client_name?: string | null
          client_surname?: string | null
          consultation_type?: string | null
          created_at?: string
          id?: string
          is_referred?: boolean
          month: number
          notes?: string | null
          referral_count?: number
          referred_at?: string | null
          referred_by?: string | null
          specialist_id: string
          updated_at?: string
          year: number
        }
        Update: {
          client_contact?: string | null
          client_name?: string | null
          client_surname?: string | null
          consultation_type?: string | null
          created_at?: string
          id?: string
          is_referred?: boolean
          month?: number
          notes?: string | null
          referral_count?: number
          referred_at?: string | null
          referred_by?: string | null
          specialist_id?: string
          updated_at?: string
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "client_referrals_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_referrals_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      client_referrals_backup: {
        Row: {
          backup_timestamp: string
          created_at: string
          id: string
          is_referred: boolean | null
          month: number
          notes: string | null
          referral_count: number
          referred_at: string | null
          referred_by: string | null
          specialist_id: string
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          backup_timestamp?: string
          created_at?: string
          id?: string
          is_referred?: boolean | null
          month: number
          notes?: string | null
          referral_count?: number
          referred_at?: string | null
          referred_by?: string | null
          specialist_id: string
          updated_at?: string
          year: number
        }
        Update: {
          backup_timestamp?: string
          created_at?: string
          id?: string
          is_referred?: boolean | null
          month?: number
          notes?: string | null
          referral_count?: number
          referred_at?: string | null
          referred_by?: string | null
          specialist_id?: string
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      consent_transactions: {
        Row: {
          consumed_at: string | null
          created_at: string
          expires_at: string
          id: string
          purpose: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          consumed_at?: string | null
          created_at?: string
          expires_at: string
          id?: string
          purpose: string
          token_hash: string
        }
        Update: {
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          purpose?: string
          token_hash?: string
        }
        Relationships: []
      }
      consent_write_receipts: {
        Row: {
          log_id: string
          recorded_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          log_id: string
          recorded_at?: string
          user_id: string
        }
        Update: {
          log_id?: string
          recorded_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consent_write_receipts_log_id_fkey"
            columns: ["log_id"]
            isOneToOne: true
            referencedRelation: "user_consent_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      danisan_basvurulari: {
        Row: {
          assigned_specialist_id: string | null
          call_attempts: number
          callback_at: string | null
          consultation_type: string
          created_at: string
          daily_call_count: number
          external_id: string | null
          full_name: string
          id: string
          ip_address: string | null
          last_call_date: string | null
          last_called_at: string | null
          lead_date: string | null
          next_call_at: string | null
          notes: string | null
          phone: string
          preferred_call_time: string | null
          source: string | null
          status: string
          therapy_type: string | null
          updated_at: string
          wa_bot_error: string | null
          wa_bot_started_at: string | null
          welcome_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_specialist_id?: string | null
          call_attempts?: number
          callback_at?: string | null
          consultation_type?: string
          created_at?: string
          daily_call_count?: number
          external_id?: string | null
          full_name: string
          id?: string
          ip_address?: string | null
          last_call_date?: string | null
          last_called_at?: string | null
          lead_date?: string | null
          next_call_at?: string | null
          notes?: string | null
          phone: string
          preferred_call_time?: string | null
          source?: string | null
          status?: string
          therapy_type?: string | null
          updated_at?: string
          wa_bot_error?: string | null
          wa_bot_started_at?: string | null
          welcome_sent_at?: string | null
        }
        Update: {
          assigned_specialist_id?: string | null
          call_attempts?: number
          callback_at?: string | null
          consultation_type?: string
          created_at?: string
          daily_call_count?: number
          external_id?: string | null
          full_name?: string
          id?: string
          ip_address?: string | null
          last_call_date?: string | null
          last_called_at?: string | null
          lead_date?: string | null
          next_call_at?: string | null
          notes?: string | null
          phone?: string
          preferred_call_time?: string | null
          source?: string | null
          status?: string
          therapy_type?: string | null
          updated_at?: string
          wa_bot_error?: string | null
          wa_bot_started_at?: string | null
          welcome_sent_at?: string | null
        }
        Relationships: []
      }
      database_backups: {
        Row: {
          backup_status: string
          backup_timestamp: string
          backup_type: string
          created_at: string
          created_by: string | null
          id: number
          notes: string | null
          tables_backed_up: string[]
          total_records: number | null
        }
        ComputedFields: never
        Insert: {
          backup_status?: string
          backup_timestamp?: string
          backup_type?: string
          created_at?: string
          created_by?: string | null
          id?: number
          notes?: string | null
          tables_backed_up?: string[]
          total_records?: number | null
        }
        Update: {
          backup_status?: string
          backup_timestamp?: string
          backup_type?: string
          created_at?: string
          created_by?: string | null
          id?: number
          notes?: string | null
          tables_backed_up?: string[]
          total_records?: number | null
        }
        Relationships: []
      }
      doki_conversations: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      doki_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "doki_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "doki_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_salaries: {
        Row: {
          base_salary: number
          bonus: number | null
          created_at: string
          created_by: string | null
          deductions: number | null
          employee_name: string
          employee_surname: string
          id: string
          notes: string | null
          payment_date: string | null
          salary_month: number
          salary_year: number
          status: string
          total_salary: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_salary: number
          bonus?: number | null
          created_at?: string
          created_by?: string | null
          deductions?: number | null
          employee_name: string
          employee_surname: string
          id?: string
          notes?: string | null
          payment_date?: string | null
          salary_month: number
          salary_year: number
          status?: string
          total_salary?: never
          updated_at?: string
        }
        Update: {
          base_salary?: number
          bonus?: number | null
          created_at?: string
          created_by?: string | null
          deductions?: number | null
          employee_name?: string
          employee_surname?: string
          id?: string
          notes?: string | null
          payment_date?: string | null
          salary_month?: number
          salary_year?: number
          status?: string
          total_salary?: never
          updated_at?: string
        }
        Relationships: []
      }
      face_to_face_referrals: {
        Row: {
          created_at: string
          id: string
          last_updated_by: string | null
          last_updated_by_name: string | null
          notes: string | null
          referral_count: number
          specialist_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_updated_by?: string | null
          last_updated_by_name?: string | null
          notes?: string | null
          referral_count?: number
          specialist_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          last_updated_by?: string | null
          last_updated_by_name?: string | null
          notes?: string | null
          referral_count?: number
          specialist_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "face_to_face_referrals_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: true
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "face_to_face_referrals_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: true
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      failed_payment_notifications: {
        Row: {
          call_error: string | null
          call_started_at: string | null
          created_at: string
          customer_name: string | null
          customer_phone: string | null
          id: string
          order_id: string
          sms_error: string | null
          sms_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          call_error?: string | null
          call_started_at?: string | null
          created_at?: string
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          order_id: string
          sms_error?: string | null
          sms_sent_at?: string | null
        }
        Update: {
          call_error?: string | null
          call_started_at?: string | null
          created_at?: string
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          order_id?: string
          sms_error?: string | null
          sms_sent_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "failed_payment_notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      favorite_specialists: {
        Row: {
          created_at: string
          id: string
          specialist_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          specialist_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          specialist_id?: string
          user_id?: string
        }
        Relationships: []
      }
      form_contents: {
        Row: {
          content: string
          created_at: string
          form_type: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          form_type: string
          id?: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          form_type?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      freepbx_extensions: {
        Row: {
          created_at: string
          customer_email: string | null
          customer_name: string
          customer_phone: string | null
          error_message: string | null
          extension: string
          id: string
          order_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_email?: string | null
          customer_name: string
          customer_phone?: string | null
          error_message?: string | null
          extension: string
          id?: string
          order_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string | null
          error_message?: string | null
          extension?: string
          id?: string
          order_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      garanti_checkout_tokens: {
        Row: {
          created_at: string
          order_id: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          order_id: string
          token_hash: string
        }
        Update: {
          created_at?: string
          order_id?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "garanti_checkout_tokens_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      garanti_control_payments: {
        Row: {
          amount: number
          auth_code: string | null
          bank_approval_note: string | null
          bank_order_id: string
          bank_response: Json | null
          confirmed_failed: boolean
          created_at: string
          error_message: string | null
          hash_verified: boolean
          host_ref: string | null
          id: string
          last_query: Json | null
          md_status: string | null
          proc_return_code: string | null
          prov_user: string
          refund_result: Json | null
          refunded_amount: number
          started_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          auth_code?: string | null
          bank_approval_note?: string | null
          bank_order_id: string
          bank_response?: Json | null
          confirmed_failed?: boolean
          created_at?: string
          error_message?: string | null
          hash_verified?: boolean
          host_ref?: string | null
          id?: string
          last_query?: Json | null
          md_status?: string | null
          proc_return_code?: string | null
          prov_user: string
          refund_result?: Json | null
          refunded_amount?: number
          started_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          auth_code?: string | null
          bank_approval_note?: string | null
          bank_order_id?: string
          bank_response?: Json | null
          confirmed_failed?: boolean
          created_at?: string
          error_message?: string | null
          hash_verified?: boolean
          host_ref?: string | null
          id?: string
          last_query?: Json | null
          md_status?: string | null
          proc_return_code?: string | null
          prov_user?: string
          refund_result?: Json | null
          refunded_amount?: number
          started_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      garanti_settings: {
        Row: {
          enabled: boolean
          id: boolean
          package_providers: NonNullable<Json>
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          id?: boolean
          package_providers?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          enabled?: boolean
          id?: boolean
          package_providers?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      garanti_subscriptions: {
        Row: {
          archived_at: string | null
          auth_code: string | null
          bank_order_id: string
          created_at: string
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          host_ref: string | null
          id: string
          is_test: boolean
          last_error: string | null
          last_error_code: string | null
          last_query: Json | null
          last_reconciled_at: string | null
          missed_charge_for: string | null
          missed_sms_sent_for: string | null
          monthly_amount: number
          next_charge_at: string | null
          order_id: string | null
          package_name: string | null
          paid_count: number
          recurring_cancel_note: string | null
          recurring_status: string
          refunded_amount: number
          replaced_by: string | null
          status: string
          total_payments: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          auth_code?: string | null
          bank_order_id: string
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          host_ref?: string | null
          id?: string
          is_test?: boolean
          last_error?: string | null
          last_error_code?: string | null
          last_query?: Json | null
          last_reconciled_at?: string | null
          missed_charge_for?: string | null
          missed_sms_sent_for?: string | null
          monthly_amount: number
          next_charge_at?: string | null
          order_id?: string | null
          package_name?: string | null
          paid_count?: number
          recurring_cancel_note?: string | null
          recurring_status?: string
          refunded_amount?: number
          replaced_by?: string | null
          status?: string
          total_payments?: number
          updated_at?: string
        }
        Update: {
          archived_at?: string | null
          auth_code?: string | null
          bank_order_id?: string
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          host_ref?: string | null
          id?: string
          is_test?: boolean
          last_error?: string | null
          last_error_code?: string | null
          last_query?: Json | null
          last_reconciled_at?: string | null
          missed_charge_for?: string | null
          missed_sms_sent_for?: string | null
          monthly_amount?: number
          next_charge_at?: string | null
          order_id?: string | null
          package_name?: string | null
          paid_count?: number
          recurring_cancel_note?: string | null
          recurring_status?: string
          refunded_amount?: number
          replaced_by?: string | null
          status?: string
          total_payments?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "garanti_subscriptions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      garanti_transactions: {
        Row: {
          amount: number | null
          auth_code: string | null
          bank_order_id: string
          created_at: string
          error_message: string | null
          hash_verified: boolean
          host_ref: string | null
          id: string
          kind: string
          md_status: string | null
          proc_return_code: string | null
          subscription_id: string | null
          success: boolean
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          auth_code?: string | null
          bank_order_id: string
          created_at?: string
          error_message?: string | null
          hash_verified?: boolean
          host_ref?: string | null
          id?: string
          kind: string
          md_status?: string | null
          proc_return_code?: string | null
          subscription_id?: string | null
          success?: boolean
        }
        Update: {
          amount?: number | null
          auth_code?: string | null
          bank_order_id?: string
          created_at?: string
          error_message?: string | null
          hash_verified?: boolean
          host_ref?: string | null
          id?: string
          kind?: string
          md_status?: string | null
          proc_return_code?: string | null
          subscription_id?: string | null
          success?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "garanti_transactions_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "garanti_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      health_test_consent_events: {
        Row: {
          action: string
          document_hash: string
          document_text: string
          document_version: string
          id: string
          operation_id: string
          purpose: string
          recorded_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          document_hash: string
          document_text: string
          document_version: string
          id?: string
          operation_id: string
          purpose: string
          recorded_at?: string
          user_id: string
        }
        Update: {
          action?: string
          document_hash?: string
          document_text?: string
          document_version?: string
          id?: string
          operation_id?: string
          purpose?: string
          recorded_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "health_test_consent_events_operation_id_fkey"
            columns: ["operation_id"]
            isOneToOne: false
            referencedRelation: "health_test_operations"
            referencedColumns: ["id"]
          },
        ]
      }
      health_test_documents: {
        Row: {
          consent: string
          created_at: string
          disclosure: string
          legal_approved_at: string | null
          published_at: string | null
          version: string
        }
        ComputedFields: never
        Insert: {
          consent: string
          created_at?: string
          disclosure: string
          legal_approved_at?: string | null
          published_at?: string | null
          version: string
        }
        Update: {
          consent?: string
          created_at?: string
          disclosure?: string
          legal_approved_at?: string | null
          published_at?: string | null
          version?: string
        }
        Relationships: []
      }
      health_test_operations: {
        Row: {
          capability_hash: string
          consent_hash: string
          created_at: string
          disclosure_hash: string
          document_version: string
          expires_at: string
          id: string
          payload_hash: string | null
          result_id: string | null
          specialist_id: string
          test_id: string
          updated_at: string
          user_id: string
          withdrawn_at: string | null
        }
        ComputedFields: never
        Insert: {
          capability_hash: string
          consent_hash: string
          created_at?: string
          disclosure_hash: string
          document_version: string
          expires_at?: string
          id?: string
          payload_hash?: string | null
          result_id?: string | null
          specialist_id: string
          test_id: string
          updated_at?: string
          user_id: string
          withdrawn_at?: string | null
        }
        Update: {
          capability_hash?: string
          consent_hash?: string
          created_at?: string
          disclosure_hash?: string
          document_version?: string
          expires_at?: string
          id?: string
          payload_hash?: string | null
          result_id?: string | null
          specialist_id?: string
          test_id?: string
          updated_at?: string
          user_id?: string
          withdrawn_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "health_test_operations_document_version_fkey"
            columns: ["document_version"]
            isOneToOne: false
            referencedRelation: "health_test_documents"
            referencedColumns: ["version"]
          },
          {
            foreignKeyName: "health_test_operations_result_id_fkey"
            columns: ["result_id"]
            isOneToOne: true
            referencedRelation: "test_results"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "health_test_operations_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "health_test_operations_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "health_test_operations_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      health_test_release: {
        Row: {
          enabled: boolean
          singleton: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          singleton?: boolean
          updated_at?: string
        }
        Update: {
          enabled?: boolean
          singleton?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      hoppa_charges: {
        Row: {
          amount: number
          charge_key: string
          created_at: string
          created_order_id: string | null
          error: string | null
          id: string
          order_ref: string
          period: number
          status: string
          subscription_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          charge_key: string
          created_at?: string
          created_order_id?: string | null
          error?: string | null
          id?: string
          order_ref: string
          period: number
          status?: string
          subscription_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          charge_key?: string
          created_at?: string
          created_order_id?: string | null
          error?: string | null
          id?: string
          order_ref?: string
          period?: number
          status?: string
          subscription_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hoppa_charges_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "hoppa_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      hoppa_subscriptions: {
        Row: {
          cancelled_at: string | null
          card_masked: string | null
          card_missing_notified_at: string | null
          card_reminder_for: string | null
          card_save_ref: string | null
          card_save_token: string | null
          card_unique_key: string | null
          created_at: string
          customer_email: string
          customer_name: string
          customer_phone: string
          failed_attempts: number
          id: string
          last_error: string | null
          monthly_amount: number
          next_charge_at: string | null
          order_id: string
          order_ref: string
          package_name: string
          package_type: string | null
          paid_months: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancelled_at?: string | null
          card_masked?: string | null
          card_missing_notified_at?: string | null
          card_reminder_for?: string | null
          card_save_ref?: string | null
          card_save_token?: string | null
          card_unique_key?: string | null
          created_at?: string
          customer_email: string
          customer_name: string
          customer_phone: string
          failed_attempts?: number
          id?: string
          last_error?: string | null
          monthly_amount: number
          next_charge_at?: string | null
          order_id: string
          order_ref: string
          package_name: string
          package_type?: string | null
          paid_months?: number
          status?: string
          updated_at?: string
        }
        Update: {
          cancelled_at?: string | null
          card_masked?: string | null
          card_missing_notified_at?: string | null
          card_reminder_for?: string | null
          card_save_ref?: string | null
          card_save_token?: string | null
          card_unique_key?: string | null
          created_at?: string
          customer_email?: string
          customer_name?: string
          customer_phone?: string
          failed_attempts?: number
          id?: string
          last_error?: string | null
          monthly_amount?: number
          next_charge_at?: string | null
          order_id?: string
          order_ref?: string
          package_name?: string
          package_type?: string | null
          paid_months?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "hoppa_subscriptions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      instagram_post_templates: {
        Row: {
          data_base64: string
          key: string
          mime_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          data_base64: string
          key: string
          mime_type?: string
          updated_at?: string
        }
        Update: {
          data_base64?: string
          key?: string
          mime_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      iyzico_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          sandbox_mode: boolean | null
          subscription_reference_code: string | null
          updated_at: string
          webhook_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          sandbox_mode?: boolean | null
          subscription_reference_code?: string | null
          updated_at?: string
          webhook_url?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          sandbox_mode?: boolean | null
          subscription_reference_code?: string | null
          updated_at?: string
          webhook_url?: string | null
        }
        Relationships: []
      }
      lead_attribution: {
        Row: {
          anonymous_session_id: string
          created_at: string
          first_touch: NonNullable<Json>
          first_visit_at: string
          id: string
          is_test: boolean
          last_touch: NonNullable<Json>
          last_visit_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          anonymous_session_id: string
          created_at?: string
          first_touch?: NonNullable<Json>
          first_visit_at?: string
          id?: string
          is_test?: boolean
          last_touch?: NonNullable<Json>
          last_visit_at?: string
          user_id?: string | null
        }
        Update: {
          anonymous_session_id?: string
          created_at?: string
          first_touch?: NonNullable<Json>
          first_visit_at?: string
          id?: string
          is_test?: boolean
          last_touch?: NonNullable<Json>
          last_visit_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      lead_ivr_announcements: {
        Row: {
          announcement_id: string
          created_at: string
          key: string
          text: string
          voice_id: string
        }
        ComputedFields: never
        Insert: {
          announcement_id: string
          created_at?: string
          key: string
          text: string
          voice_id: string
        }
        Update: {
          announcement_id?: string
          created_at?: string
          key?: string
          text?: string
          voice_id?: string
        }
        Relationships: []
      }
      lead_ivr_call_events: {
        Row: {
          call_id: string
          event_key: string
          kind: string
          line: string
          occurred_at: string
          reason: string | null
          received_at: string
        }
        ComputedFields: never
        Insert: {
          call_id: string
          event_key: string
          kind: string
          line: string
          occurred_at: string
          reason?: string | null
          received_at?: string
        }
        Update: {
          call_id?: string
          event_key?: string
          kind?: string
          line?: string
          occurred_at?: string
          reason?: string | null
          received_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_ivr_call_events_call_id_fkey"
            columns: ["call_id"]
            isOneToOne: false
            referencedRelation: "lead_ivr_calls"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_ivr_calls: {
        Row: {
          area_key: string
          call_status: string | null
          campaign_id: string
          created_at: string
          digit: string | null
          dispatched_at: string | null
          id: string
          lead_id: string | null
          notified_at: string | null
          pbx_call_id: string | null
          phone: string
          state: string
        }
        ComputedFields: never
        Insert: {
          area_key: string
          call_status?: string | null
          campaign_id: string
          created_at?: string
          digit?: string | null
          dispatched_at?: string | null
          id?: string
          lead_id?: string | null
          notified_at?: string | null
          pbx_call_id?: string | null
          phone: string
          state?: string
        }
        Update: {
          area_key?: string
          call_status?: string | null
          campaign_id?: string
          created_at?: string
          digit?: string | null
          dispatched_at?: string | null
          id?: string
          lead_id?: string | null
          notified_at?: string | null
          pbx_call_id?: string | null
          phone?: string
          state?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_ivr_calls_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "lead_ivr_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_ivr_calls_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "danisan_basvurulari"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_ivr_campaign_metadata: {
        Row: {
          campaign_id: string
          source_status: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          source_status: string
        }
        Update: {
          campaign_id?: string
          source_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_ivr_campaign_metadata_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "lead_ivr_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_ivr_campaigns: {
        Row: {
          cli: string
          created_at: string
          created_by: string | null
          error: string | null
          id: string
          status: string
          total: number
          updated_at: string
          verimor_campaign_id: string | null
          webhook_token_hash: string
        }
        ComputedFields: never
        Insert: {
          cli: string
          created_at?: string
          created_by?: string | null
          error?: string | null
          id?: string
          status?: string
          total?: number
          updated_at?: string
          verimor_campaign_id?: string | null
          webhook_token_hash: string
        }
        Update: {
          cli?: string
          created_at?: string
          created_by?: string | null
          error?: string | null
          id?: string
          status?: string
          total?: number
          updated_at?: string
          verimor_campaign_id?: string | null
          webhook_token_hash?: string
        }
        Relationships: []
      }
      lead_pipeline: {
        Row: {
          manual: boolean
          stage: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          manual?: boolean
          stage?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          manual?: boolean
          stage?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      lead_qualification_history: {
        Row: {
          computed_at: string
          created_at: string
          decision: string
          first_paid_at: string | null
          qualified_at: string | null
          qualified_at_precision: string
          rule_version: string
          score_at_qualification: number | null
          threshold: number
          trigger_event: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          computed_at?: string
          created_at?: string
          decision: string
          first_paid_at?: string | null
          qualified_at?: string | null
          qualified_at_precision: string
          rule_version: string
          score_at_qualification?: number | null
          threshold: number
          trigger_event?: string | null
          user_id: string
        }
        Update: {
          computed_at?: string
          created_at?: string
          decision?: string
          first_paid_at?: string | null
          qualified_at?: string | null
          qualified_at_precision?: string
          rule_version?: string
          score_at_qualification?: number | null
          threshold?: number
          trigger_event?: string | null
          user_id?: string
        }
        Relationships: []
      }
      lead_session_authority: {
        Row: {
          expires_at: string
          session_id: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          session_id: string
          token_hash: string
        }
        Update: {
          expires_at?: string
          session_id?: string
          token_hash?: string
        }
        Relationships: []
      }
      lead_stage_history: {
        Row: {
          change_source: string
          changed_by: string | null
          created_at: string
          id: string
          new_stage: string
          previous_stage: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          change_source?: string
          changed_by?: string | null
          created_at?: string
          id?: string
          new_stage: string
          previous_stage?: string | null
          user_id: string
        }
        Update: {
          change_source?: string
          changed_by?: string | null
          created_at?: string
          id?: string
          new_stage?: string
          previous_stage?: string | null
          user_id?: string
        }
        Relationships: []
      }
      legal_evidence: {
        Row: {
          created_at: string
          deleted_at: string
          deleted_by: string | null
          email_logs: NonNullable<Json>
          id: string
          notes: string | null
          orders_data: NonNullable<Json>
          profile_data: NonNullable<Json>
          referrals_data: NonNullable<Json>
          screenshot_urls: string[] | null
          specialist_email: string | null
          specialist_id: string | null
          specialist_name: string
          specialist_phone: string | null
          specialist_tc_no: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_at?: string
          deleted_by?: string | null
          email_logs?: NonNullable<Json>
          id?: string
          notes?: string | null
          orders_data?: NonNullable<Json>
          profile_data?: NonNullable<Json>
          referrals_data?: NonNullable<Json>
          screenshot_urls?: string[] | null
          specialist_email?: string | null
          specialist_id?: string | null
          specialist_name: string
          specialist_phone?: string | null
          specialist_tc_no?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string
          deleted_by?: string | null
          email_logs?: NonNullable<Json>
          id?: string
          notes?: string | null
          orders_data?: NonNullable<Json>
          profile_data?: NonNullable<Json>
          referrals_data?: NonNullable<Json>
          screenshot_urls?: string[] | null
          specialist_email?: string | null
          specialist_id?: string | null
          specialist_name?: string
          specialist_phone?: string | null
          specialist_tc_no?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      legal_proceedings: {
        Row: {
          contract_pdf_url: string | null
          created_at: string
          created_by: string | null
          customer_name: string
          id: string
          invoice_pdf_url: string | null
          is_paid: boolean
          notes: string | null
          proceeding_amount: number
          status: string
          total_months: number
          unpaid_months: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contract_pdf_url?: string | null
          created_at?: string
          created_by?: string | null
          customer_name: string
          id?: string
          invoice_pdf_url?: string | null
          is_paid?: boolean
          notes?: string | null
          proceeding_amount: number
          status: string
          total_months: number
          unpaid_months: number
          updated_at?: string
        }
        Update: {
          contract_pdf_url?: string | null
          created_at?: string
          created_by?: string | null
          customer_name?: string
          id?: string
          invoice_pdf_url?: string | null
          is_paid?: boolean
          notes?: string | null
          proceeding_amount?: number
          status?: string
          total_months?: number
          unpaid_months?: number
          updated_at?: string
        }
        Relationships: []
      }
      litigation_cases: {
        Row: {
          claim_amount: number
          contract_pdf_url: string | null
          court_name: string | null
          created_at: string
          created_by: string | null
          defendant_address: string | null
          defendant_city: string | null
          defendant_email: string | null
          defendant_name: string
          defendant_phone: string | null
          defendant_tc_no: string | null
          file_no: string | null
          id: string
          invoice_pdf_url: string | null
          legal_proceeding_id: string | null
          notes: string | null
          specialist_id: string | null
          status: string
          summary: string | null
          unpaid_months: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          claim_amount?: number
          contract_pdf_url?: string | null
          court_name?: string | null
          created_at?: string
          created_by?: string | null
          defendant_address?: string | null
          defendant_city?: string | null
          defendant_email?: string | null
          defendant_name: string
          defendant_phone?: string | null
          defendant_tc_no?: string | null
          file_no?: string | null
          id?: string
          invoice_pdf_url?: string | null
          legal_proceeding_id?: string | null
          notes?: string | null
          specialist_id?: string | null
          status?: string
          summary?: string | null
          unpaid_months?: number
          updated_at?: string
        }
        Update: {
          claim_amount?: number
          contract_pdf_url?: string | null
          court_name?: string | null
          created_at?: string
          created_by?: string | null
          defendant_address?: string | null
          defendant_city?: string | null
          defendant_email?: string | null
          defendant_name?: string
          defendant_phone?: string | null
          defendant_tc_no?: string | null
          file_no?: string | null
          id?: string
          invoice_pdf_url?: string | null
          legal_proceeding_id?: string | null
          notes?: string | null
          specialist_id?: string | null
          status?: string
          summary?: string | null
          unpaid_months?: number
          updated_at?: string
        }
        Relationships: []
      }
      litigation_evidence_items: {
        Row: {
          case_id: string
          category: string
          created_at: string
          created_by: string | null
          description: string | null
          file_url: string | null
          id: string
          importance: string
          occurred_at: string | null
          source_ref: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          case_id: string
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_url?: string | null
          id?: string
          importance?: string
          occurred_at?: string | null
          source_ref?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          case_id?: string
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string | null
          file_url?: string | null
          id?: string
          importance?: string
          occurred_at?: string | null
          source_ref?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "litigation_evidence_items_case_id_fkey"
            columns: ["case_id"]
            isOneToOne: false
            referencedRelation: "litigation_cases"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_ad_creatives: {
        Row: {
          ad_id: string
          ad_name: string | null
          creative_id: string | null
          effective_status: string | null
          thumbnail_url: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ad_id: string
          ad_name?: string | null
          creative_id?: string | null
          effective_status?: string | null
          thumbnail_url?: string | null
          updated_at?: string
        }
        Update: {
          ad_id?: string
          ad_name?: string | null
          creative_id?: string | null
          effective_status?: string | null
          thumbnail_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      meta_capi_events: {
        Row: {
          attempts: number
          created_at: string
          dataset_id: string | null
          event_id: string
          event_key: string
          event_name: string
          event_time: string | null
          events_received: number | null
          fbtrace_id: string | null
          http_status: number | null
          id: string
          is_test: boolean
          last_attempt_at: string | null
          last_error: string | null
          meta_messages: Json | null
          meta_status: string | null
          order_id: string | null
          payload: Json | null
          sent_at: string | null
          status: string
          user_id: string | null
          value: number | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          dataset_id?: string | null
          event_id: string
          event_key: string
          event_name: string
          event_time?: string | null
          events_received?: number | null
          fbtrace_id?: string | null
          http_status?: number | null
          id?: string
          is_test?: boolean
          last_attempt_at?: string | null
          last_error?: string | null
          meta_messages?: Json | null
          meta_status?: string | null
          order_id?: string | null
          payload?: Json | null
          sent_at?: string | null
          status?: string
          user_id?: string | null
          value?: number | null
        }
        Update: {
          attempts?: number
          created_at?: string
          dataset_id?: string | null
          event_id?: string
          event_key?: string
          event_name?: string
          event_time?: string | null
          events_received?: number | null
          fbtrace_id?: string | null
          http_status?: number | null
          id?: string
          is_test?: boolean
          last_attempt_at?: string | null
          last_error?: string | null
          meta_messages?: Json | null
          meta_status?: string | null
          order_id?: string | null
          payload?: Json | null
          sent_at?: string | null
          status?: string
          user_id?: string | null
          value?: number | null
        }
        Relationships: []
      }
      meta_daily_metrics: {
        Row: {
          account_id: string | null
          ad_id: string
          ad_name: string | null
          adset_id: string | null
          adset_name: string | null
          campaign_id: string | null
          campaign_name: string | null
          clicks: number
          cost_per_link_click: number | null
          cpc: number | null
          cpm: number | null
          ctr: number | null
          date: string
          date_stop: string | null
          frequency: number | null
          impressions: number
          link_clicks: number | null
          meta_leads: number
          raw_action_values: Json | null
          raw_actions: Json | null
          reach: number | null
          spend: number
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          ad_id: string
          ad_name?: string | null
          adset_id?: string | null
          adset_name?: string | null
          campaign_id?: string | null
          campaign_name?: string | null
          clicks?: number
          cost_per_link_click?: number | null
          cpc?: number | null
          cpm?: number | null
          ctr?: number | null
          date: string
          date_stop?: string | null
          frequency?: number | null
          impressions?: number
          link_clicks?: number | null
          meta_leads?: number
          raw_action_values?: Json | null
          raw_actions?: Json | null
          reach?: number | null
          spend?: number
          synced_at?: string
        }
        Update: {
          account_id?: string | null
          ad_id?: string
          ad_name?: string | null
          adset_id?: string | null
          adset_name?: string | null
          campaign_id?: string | null
          campaign_name?: string | null
          clicks?: number
          cost_per_link_click?: number | null
          cpc?: number | null
          cpm?: number | null
          ctr?: number | null
          date?: string
          date_stop?: string | null
          frequency?: number | null
          impressions?: number
          link_clicks?: number | null
          meta_leads?: number
          raw_action_values?: Json | null
          raw_actions?: Json | null
          reach?: number | null
          spend?: number
          synced_at?: string
        }
        Relationships: []
      }
      meta_purchase_reports: {
        Row: {
          amount: number
          event_id: string
          order_id: string
          response: string | null
          sent_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          event_id: string
          order_id: string
          response?: string | null
          sent_at?: string
          status: string
        }
        Update: {
          amount?: number
          event_id?: string
          order_id?: string
          response?: string | null
          sent_at?: string
          status?: string
        }
        Relationships: []
      }
      mobile_activity_logs: {
        Row: {
          action_type: string
          app_version: string | null
          created_at: string
          details: string | null
          device_info: string | null
          id: string
          is_native: boolean | null
          page_title: string | null
          page_url: string | null
          platform: string | null
          session_end: string | null
          session_id: string | null
          session_start: string | null
          user_agent: string | null
          user_email: string | null
          user_id: string | null
          user_name: string | null
          user_role: string | null
        }
        ComputedFields: never
        Insert: {
          action_type?: string
          app_version?: string | null
          created_at?: string
          details?: string | null
          device_info?: string | null
          id?: string
          is_native?: boolean | null
          page_title?: string | null
          page_url?: string | null
          platform?: string | null
          session_end?: string | null
          session_id?: string | null
          session_start?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
          user_name?: string | null
          user_role?: string | null
        }
        Update: {
          action_type?: string
          app_version?: string | null
          created_at?: string
          details?: string | null
          device_info?: string | null
          id?: string
          is_native?: boolean | null
          page_title?: string | null
          page_url?: string | null
          platform?: string | null
          session_end?: string | null
          session_id?: string | null
          session_start?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_id?: string | null
          user_name?: string | null
          user_role?: string | null
        }
        Relationships: []
      }
      order_document_delivery_claims: {
        Row: {
          content_hash: string
          created_at: string
          order_id: string
        }
        ComputedFields: never
        Insert: {
          content_hash: string
          created_at?: string
          order_id: string
        }
        Update: {
          content_hash?: string
          created_at?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_document_delivery_claims_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_manual_approval_events: {
        Row: {
          action: string
          actor_id: string
          created_at: string
          id: string
          order_id: string
          reason: string
          specialist_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id: string
          created_at?: string
          id?: string
          order_id: string
          reason: string
          specialist_id: string
        }
        Update: {
          action?: string
          actor_id?: string
          created_at?: string
          id?: string
          order_id?: string
          reason?: string
          specialist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_manual_approval_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_manual_approval_events_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_manual_approval_events_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      order_manual_approvals: {
        Row: {
          active: boolean
          approved_at: string
          approved_by: string
          order_id: string
          reason: string
          reverted_at: string | null
          reverted_by: string | null
          specialist_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          approved_at?: string
          approved_by: string
          order_id: string
          reason: string
          reverted_at?: string | null
          reverted_by?: string | null
          specialist_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          approved_at?: string
          approved_by?: string
          order_id?: string
          reason?: string
          reverted_at?: string | null
          reverted_by?: string | null
          specialist_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_manual_approvals_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_manual_approvals_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_manual_approvals_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      order_notes: {
        Row: {
          created_at: string
          created_by: string
          id: string
          note: string
          order_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          id?: string
          note: string
          order_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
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
          amount: number
          approved_at: string | null
          approved_by: string | null
          company_name: string | null
          company_tax_no: string | null
          company_tax_office: string | null
          contract_emails_sent: boolean | null
          contract_generated_at: string | null
          contract_ip_address: string | null
          created_at: string
          customer_address: string | null
          customer_city: string | null
          customer_email: string
          customer_name: string
          customer_phone: string | null
          customer_tc_no: string | null
          customer_type: string
          deleted_at: string | null
          distance_sales_pdf_content: string | null
          id: string
          invoice_date: string | null
          invoice_number: string | null
          invoice_sent: boolean
          is_first_order: boolean | null
          iyzico_customer_reference_code: string | null
          package_name: string
          package_type: string
          parent_order_id: string | null
          payment_method: string
          payment_status: string | null
          payment_transaction_id: string | null
          pre_info_pdf_content: string | null
          status: string
          subscription_month: number | null
          subscription_reference_code: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          approved_at?: string | null
          approved_by?: string | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          contract_emails_sent?: boolean | null
          contract_generated_at?: string | null
          contract_ip_address?: string | null
          created_at?: string
          customer_address?: string | null
          customer_city?: string | null
          customer_email: string
          customer_name: string
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string
          deleted_at?: string | null
          distance_sales_pdf_content?: string | null
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          invoice_sent?: boolean
          is_first_order?: boolean | null
          iyzico_customer_reference_code?: string | null
          package_name: string
          package_type: string
          parent_order_id?: string | null
          payment_method: string
          payment_status?: string | null
          payment_transaction_id?: string | null
          pre_info_pdf_content?: string | null
          status?: string
          subscription_month?: number | null
          subscription_reference_code?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          company_name?: string | null
          company_tax_no?: string | null
          company_tax_office?: string | null
          contract_emails_sent?: boolean | null
          contract_generated_at?: string | null
          contract_ip_address?: string | null
          created_at?: string
          customer_address?: string | null
          customer_city?: string | null
          customer_email?: string
          customer_name?: string
          customer_phone?: string | null
          customer_tc_no?: string | null
          customer_type?: string
          deleted_at?: string | null
          distance_sales_pdf_content?: string | null
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          invoice_sent?: boolean
          is_first_order?: boolean | null
          iyzico_customer_reference_code?: string | null
          package_name?: string
          package_type?: string
          parent_order_id?: string | null
          payment_method?: string
          payment_status?: string | null
          payment_transaction_id?: string | null
          pre_info_pdf_content?: string | null
          status?: string
          subscription_month?: number | null
          subscription_reference_code?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_parent_order_id_fkey"
            columns: ["parent_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      otp_codes: {
        Row: {
          code: string
          created_at: string
          expires_at: string
          failed_attempts: number
          id: string
          is_used: boolean
          phone: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          expires_at?: string
          failed_attempts?: number
          id?: string
          is_used?: boolean
          phone: string
          user_id?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          expires_at?: string
          failed_attempts?: number
          id?: string
          is_used?: boolean
          phone?: string
          user_id?: string | null
        }
        Relationships: []
      }
      packages: {
        Row: {
          color: string
          created_at: string
          features: string[]
          icon: string
          id: string
          is_active: boolean | null
          link: string | null
          name: string
          original_price: number
          package_key: string
          popular: boolean | null
          price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          features?: string[]
          icon?: string
          id?: string
          is_active?: boolean | null
          link?: string | null
          name: string
          original_price: number
          package_key: string
          popular?: boolean | null
          price: number
          updated_at?: string
        }
        Update: {
          color?: string
          created_at?: string
          features?: string[]
          icon?: string
          id?: string
          is_active?: boolean | null
          link?: string | null
          name?: string
          original_price?: number
          package_key?: string
          popular?: boolean | null
          price?: number
          updated_at?: string
        }
        Relationships: []
      }
      panel_gate_config: {
        Row: {
          backup_code_hashes: string[]
          enabled: boolean
          id: number
          paused_on: string | null
          pending_secret: string | null
          totp_secret: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          backup_code_hashes?: string[]
          enabled?: boolean
          id?: number
          paused_on?: string | null
          pending_secret?: string | null
          totp_secret?: string | null
          updated_at?: string
        }
        Update: {
          backup_code_hashes?: string[]
          enabled?: boolean
          id?: number
          paused_on?: string | null
          pending_secret?: string | null
          totp_secret?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      panel_gate_failures: {
        Row: {
          failures: number
          key: string
          locked_until: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          failures?: number
          key: string
          locked_until?: string | null
          updated_at?: string
        }
        Update: {
          failures?: number
          key?: string
          locked_until?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      panel_gate_sessions: {
        Row: {
          created_at: string
          expires_at: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          session_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      partner_commission_payments: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          id: string
          invoice_no: string | null
          notes: string | null
          paid_at: string
          partner_id: string
          payment_method: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_no?: string | null
          notes?: string | null
          paid_at?: string
          partner_id: string
          payment_method?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_no?: string | null
          notes?: string | null
          paid_at?: string
          partner_id?: string
          payment_method?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "partner_commission_payments_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partner_referrals: {
        Row: {
          commission_amount: number
          commission_status: string
          created_at: string
          first_order_id: string | null
          first_paid_at: string | null
          id: string
          landing_url: string | null
          notes: string | null
          paid_at: string | null
          partner_id: string
          payment_id: string | null
          ref_code_used: string | null
          signup_at: string
          signup_session_id: string | null
          source: string
          specialist_email: string
          specialist_name: string | null
          specialist_phone: string | null
          specialist_user_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          commission_amount?: number
          commission_status?: string
          created_at?: string
          first_order_id?: string | null
          first_paid_at?: string | null
          id?: string
          landing_url?: string | null
          notes?: string | null
          paid_at?: string | null
          partner_id: string
          payment_id?: string | null
          ref_code_used?: string | null
          signup_at?: string
          signup_session_id?: string | null
          source?: string
          specialist_email: string
          specialist_name?: string | null
          specialist_phone?: string | null
          specialist_user_id?: string | null
          updated_at?: string
        }
        Update: {
          commission_amount?: number
          commission_status?: string
          created_at?: string
          first_order_id?: string | null
          first_paid_at?: string | null
          id?: string
          landing_url?: string | null
          notes?: string | null
          paid_at?: string | null
          partner_id?: string
          payment_id?: string | null
          ref_code_used?: string | null
          signup_at?: string
          signup_session_id?: string | null
          source?: string
          specialist_email?: string
          specialist_name?: string | null
          specialist_phone?: string | null
          specialist_user_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "partner_referrals_first_order_id_fkey"
            columns: ["first_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "partner_referrals_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      partners: {
        Row: {
          commission_per_signup: number
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          id: string
          is_active: boolean
          name: string
          notes: string | null
          referral_code: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          commission_per_signup?: number
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          referral_code: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          commission_per_signup?: number
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          referral_code?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      patient_contact_claims: {
        Row: {
          consumed_at: string | null
          created_at: string
          expires_at: string
          id: string
          phone: string
          specialist_id: string
          token_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consumed_at?: string | null
          created_at?: string
          expires_at: string
          id?: string
          phone: string
          specialist_id: string
          token_hash: string
          user_id: string
        }
        Update: {
          consumed_at?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          phone?: string
          specialist_id?: string
          token_hash?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "patient_contact_claims_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patient_contact_claims_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      patient_profiles: {
        Row: {
          auth_provider: string | null
          birth_date: string | null
          city: string | null
          created_at: string
          email: string | null
          first_name: string | null
          full_name: string | null
          gender: string | null
          id: string
          last_name: string | null
          phone: string | null
          profile_picture: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth_provider?: string | null
          birth_date?: string | null
          city?: string | null
          created_at?: string
          email?: string | null
          first_name?: string | null
          full_name?: string | null
          gender?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          profile_picture?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          auth_provider?: string | null
          birth_date?: string | null
          city?: string | null
          created_at?: string
          email?: string | null
          first_name?: string | null
          full_name?: string | null
          gender?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          profile_picture?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_checkout_sessions: {
        Row: {
          conversation_id: string
          created_at: string
          currency: string
          customer_reference_code: string | null
          expected_amount: number
          expires_at: string
          id: string
          initialized_at: string | null
          iyzico_token: string | null
          last_error: string | null
          order_id: string
          plan_ref: string
          settled_at: string | null
          status: string
          subscription_reference_code: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          created_at?: string
          currency?: string
          customer_reference_code?: string | null
          expected_amount: number
          expires_at?: string
          id?: string
          initialized_at?: string | null
          iyzico_token?: string | null
          last_error?: string | null
          order_id: string
          plan_ref: string
          settled_at?: string | null
          status?: string
          subscription_reference_code?: string | null
          updated_at?: string
        }
        Update: {
          conversation_id?: string
          created_at?: string
          currency?: string
          customer_reference_code?: string | null
          expected_amount?: number
          expires_at?: string
          id?: string
          initialized_at?: string | null
          iyzico_token?: string | null
          last_error?: string | null
          order_id?: string
          plan_ref?: string
          settled_at?: string | null
          status?: string
          subscription_reference_code?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_checkout_sessions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_method_changes: {
        Row: {
          completed_at: string | null
          created_at: string
          error_message: string | null
          id: string
          initiated_by: string | null
          iyzico_checkout_url: string | null
          iyzico_token: string | null
          new_payment_method: string
          new_subscription_ref: string | null
          notes: string | null
          old_payment_method: string | null
          old_subscription_ref: string | null
          specialist_email: string
          specialist_name: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          initiated_by?: string | null
          iyzico_checkout_url?: string | null
          iyzico_token?: string | null
          new_payment_method: string
          new_subscription_ref?: string | null
          notes?: string | null
          old_payment_method?: string | null
          old_subscription_ref?: string | null
          specialist_email: string
          specialist_name?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          initiated_by?: string | null
          iyzico_checkout_url?: string | null
          iyzico_token?: string | null
          new_payment_method?: string
          new_subscription_ref?: string | null
          notes?: string | null
          old_payment_method?: string | null
          old_subscription_ref?: string | null
          specialist_email?: string
          specialist_name?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      payment_receipts: {
        Row: {
          amount: number
          binding: string
          charge_reference: string
          created_at: string
          currency: string
          customer_reference_code: string
          id: string
          order_id: string
          paid_at: string
          payment_key: string
          provider: string
          session_id: string | null
          source: string
          subscription_reference_code: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          binding: string
          charge_reference: string
          created_at?: string
          currency: string
          customer_reference_code: string
          id?: string
          order_id: string
          paid_at: string
          payment_key: string
          provider?: string
          session_id?: string | null
          source: string
          subscription_reference_code: string
        }
        Update: {
          amount?: number
          binding?: string
          charge_reference?: string
          created_at?: string
          currency?: string
          customer_reference_code?: string
          id?: string
          order_id?: string
          paid_at?: string
          payment_key?: string
          provider?: string
          session_id?: string | null
          source?: string
          subscription_reference_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_receipts_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_receipts_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "payment_checkout_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      pbx_missed_transfer_notifications: {
        Row: {
          call_date: string | null
          client_phone: string | null
          created_at: string
          id: string
          signature: string
          specialist_ext: string | null
          specialist_name: string | null
          specialist_phone: string | null
          whatsapp_client_ok: boolean | null
          whatsapp_specialist_ok: boolean | null
        }
        ComputedFields: never
        Insert: {
          call_date?: string | null
          client_phone?: string | null
          created_at?: string
          id?: string
          signature: string
          specialist_ext?: string | null
          specialist_name?: string | null
          specialist_phone?: string | null
          whatsapp_client_ok?: boolean | null
          whatsapp_specialist_ok?: boolean | null
        }
        Update: {
          call_date?: string | null
          client_phone?: string | null
          created_at?: string
          id?: string
          signature?: string
          specialist_ext?: string | null
          specialist_name?: string | null
          specialist_phone?: string | null
          whatsapp_client_ok?: boolean | null
          whatsapp_specialist_ok?: boolean | null
        }
        Relationships: []
      }
      processed_emails: {
        Row: {
          from_address: string | null
          id: string
          message_id: string
          processed_at: string
          result: string | null
          subject: string | null
        }
        ComputedFields: never
        Insert: {
          from_address?: string | null
          id?: string
          message_id: string
          processed_at?: string
          result?: string | null
          subject?: string | null
        }
        Update: {
          from_address?: string | null
          id?: string
          message_id?: string
          processed_at?: string
          result?: string | null
          subject?: string | null
        }
        Relationships: []
      }
      prospective_registrations: {
        Row: {
          consultant_name: string
          consultant_phone: string
          consultant_surname: string
          created_at: string
          id: string
          notes: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          consultant_name: string
          consultant_phone: string
          consultant_surname: string
          created_at?: string
          id?: string
          notes?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          consultant_name?: string
          consultant_phone?: string
          consultant_surname?: string
          created_at?: string
          id?: string
          notes?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      push_tokens: {
        Row: {
          created_at: string
          id: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          platform: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reels_jobs: {
        Row: {
          created_at: string
          id: string
          notice_claimed_at: string | null
          notice_message_id: string | null
          notice_sent_at: string | null
          notice_status: string
          specialist_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notice_claimed_at?: string | null
          notice_message_id?: string | null
          notice_sent_at?: string | null
          notice_status?: string
          specialist_id?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          notice_claimed_at?: string | null
          notice_message_id?: string | null
          notice_sent_at?: string | null
          notice_status?: string
          specialist_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reels_jobs_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: true
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reels_jobs_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: true
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      reels_team_members: {
        Row: {
          active: boolean
          created_at: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reels_uploads: {
        Row: {
          byte_size: number
          created_at: string
          filename: string
          id: string
          job_id: string
          mime_type: string
          status: string
          storage_path: string
          updated_at: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          byte_size: number
          created_at?: string
          filename: string
          id: string
          job_id: string
          mime_type: string
          status?: string
          storage_path: string
          updated_at?: string
          uploaded_by: string
        }
        Update: {
          byte_size?: number
          created_at?: string
          filename?: string
          id?: string
          job_id?: string
          mime_type?: string
          status?: string
          storage_path?: string
          updated_at?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "reels_uploads_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "reels_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      reels_videos: {
        Row: {
          byte_size: number
          created_at: string
          id: string
          job_id: string
          mime_type: string
          sha256: string
          storage_path: string
          updated_at: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          byte_size: number
          created_at?: string
          id?: string
          job_id: string
          mime_type: string
          sha256: string
          storage_path: string
          updated_at?: string
          uploaded_by: string
        }
        Update: {
          byte_size?: number
          created_at?: string
          id?: string
          job_id?: string
          mime_type?: string
          sha256?: string
          storage_path?: string
          updated_at?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "reels_videos_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "reels_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      registration_analytics: {
        Row: {
          click_events: Json | null
          completed: boolean | null
          created_at: string | null
          current_step: number | null
          device_type: string | null
          id: string
          landing_url: string | null
          last_activity_at: string | null
          left_at: string | null
          max_step_reached: number | null
          ref_code: string | null
          referrer: string | null
          session_id: string
          specialist_email: string | null
          specialist_user_id: string | null
          started_at: string | null
          step_timestamps: Json | null
          time_on_page: number | null
          user_agent: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          visitor_id: string | null
        }
        ComputedFields: never
        Insert: {
          click_events?: Json | null
          completed?: boolean | null
          created_at?: string | null
          current_step?: number | null
          device_type?: string | null
          id?: string
          landing_url?: string | null
          last_activity_at?: string | null
          left_at?: string | null
          max_step_reached?: number | null
          ref_code?: string | null
          referrer?: string | null
          session_id: string
          specialist_email?: string | null
          specialist_user_id?: string | null
          started_at?: string | null
          step_timestamps?: Json | null
          time_on_page?: number | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          visitor_id?: string | null
        }
        Update: {
          click_events?: Json | null
          completed?: boolean | null
          created_at?: string | null
          current_step?: number | null
          device_type?: string | null
          id?: string
          landing_url?: string | null
          last_activity_at?: string | null
          left_at?: string | null
          max_step_reached?: number | null
          ref_code?: string | null
          referrer?: string | null
          session_id?: string
          specialist_email?: string | null
          specialist_user_id?: string | null
          started_at?: string | null
          step_timestamps?: Json | null
          time_on_page?: number | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          visitor_id?: string | null
        }
        Relationships: []
      }
      registration_followups: {
        Row: {
          note: string | null
          status: string
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          note?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          note?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: []
      }
      registration_reminders: {
        Row: {
          channel: string
          id: string
          reminder_no: number
          sent_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          channel: string
          id?: string
          reminder_no: number
          sent_at?: string
          user_id: string
        }
        Update: {
          channel?: string
          id?: string
          reminder_no?: number
          sent_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string
          created_at: string
          id: string
          rating: number
          reviewer_email: string
          reviewer_name: string
          specialist_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          comment: string
          created_at?: string
          id?: string
          rating: number
          reviewer_email: string
          reviewer_name: string
          specialist_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          comment?: string
          created_at?: string
          id?: string
          rating?: number
          reviewer_email?: string
          reviewer_name?: string
          specialist_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_sms: {
        Row: {
          created_at: string
          customer_name: string | null
          error_message: string | null
          id: string
          message: string
          order_id: string | null
          phone: string
          scheduled_at: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name?: string | null
          error_message?: string | null
          id?: string
          message: string
          order_id?: string | null
          phone: string
          scheduled_at: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          customer_name?: string | null
          error_message?: string | null
          id?: string
          message?: string
          order_id?: string | null
          phone?: string
          scheduled_at?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: []
      }
      scoring_rules: {
        Row: {
          category: string
          description: string | null
          enabled: boolean
          id: string
          max_points: number | null
          points: number
          rule_key: string
          rule_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          description?: string | null
          enabled?: boolean
          id?: string
          max_points?: number | null
          points?: number
          rule_key: string
          rule_name: string
          updated_at?: string
        }
        Update: {
          category?: string
          description?: string | null
          enabled?: boolean
          id?: string
          max_points?: number | null
          points?: number
          rule_key?: string
          rule_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_branches: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          icon: string | null
          id: string
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      seo_keyword_snapshots: {
        Row: {
          clicks: number
          ctr: number
          fetched_at: string
          id: string
          impressions: number
          page: string
          period: string
          position: number
          query: string
        }
        ComputedFields: never
        Insert: {
          clicks?: number
          ctr?: number
          fetched_at?: string
          id?: string
          impressions?: number
          page: string
          period: string
          position?: number
          query: string
        }
        Update: {
          clicks?: number
          ctr?: number
          fetched_at?: string
          id?: string
          impressions?: number
          page?: string
          period?: string
          position?: number
          query?: string
        }
        Relationships: []
      }
      seo_keywords: {
        Row: {
          blog_post_id: string | null
          branch_id: string
          content_status: string
          created_at: string
          difficulty: string | null
          error_message: string | null
          generated_at: string | null
          id: string
          main_keyword: string
          priority: number
          related_keywords: string[]
          search_intent: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blog_post_id?: string | null
          branch_id: string
          content_status?: string
          created_at?: string
          difficulty?: string | null
          error_message?: string | null
          generated_at?: string | null
          id?: string
          main_keyword: string
          priority?: number
          related_keywords?: string[]
          search_intent?: string | null
          updated_at?: string
        }
        Update: {
          blog_post_id?: string | null
          branch_id?: string
          content_status?: string
          created_at?: string
          difficulty?: string | null
          error_message?: string | null
          generated_at?: string | null
          id?: string
          main_keyword?: string
          priority?: number
          related_keywords?: string[]
          search_intent?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_keywords_blog_post_id_fkey"
            columns: ["blog_post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_keywords_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "seo_branches"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_page_engagement: {
        Row: {
          created_at: string
          duration_ms: number
          from_search: boolean
          id: string
          path: string
          referrer_host: string | null
          session_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_ms?: number
          from_search?: boolean
          id?: string
          path: string
          referrer_host?: string | null
          session_id?: string | null
        }
        Update: {
          created_at?: string
          duration_ms?: number
          from_search?: boolean
          id?: string
          path?: string
          referrer_host?: string | null
          session_id?: string | null
        }
        Relationships: []
      }
      seo_suggestions: {
        Row: {
          applied_at: string | null
          created_at: string
          ctr: number
          current_description: string | null
          current_title: string | null
          id: string
          impressions: number
          issue: string
          main_query: string | null
          page: string
          position: number
          severity: string
          status: string
          suggested_description: string | null
          suggested_title: string | null
          target_id: string | null
          target_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          applied_at?: string | null
          created_at?: string
          ctr?: number
          current_description?: string | null
          current_title?: string | null
          id?: string
          impressions?: number
          issue: string
          main_query?: string | null
          page: string
          position?: number
          severity?: string
          status?: string
          suggested_description?: string | null
          suggested_title?: string | null
          target_id?: string | null
          target_type: string
          updated_at?: string
        }
        Update: {
          applied_at?: string | null
          created_at?: string
          ctr?: number
          current_description?: string | null
          current_title?: string | null
          id?: string
          impressions?: number
          issue?: string
          main_query?: string | null
          page?: string
          position?: number
          severity?: string
          status?: string
          suggested_description?: string | null
          suggested_title?: string | null
          target_id?: string | null
          target_type?: string
          updated_at?: string
        }
        Relationships: []
      }
      seo_sync_runs: {
        Row: {
          error: string | null
          finished_at: string | null
          id: string
          rows_fetched: number
          started_at: string
          status: string
          suggestions_created: number
        }
        ComputedFields: never
        Insert: {
          error?: string | null
          finished_at?: string | null
          id?: string
          rows_fetched?: number
          started_at?: string
          status?: string
          suggestions_created?: number
        }
        Update: {
          error?: string | null
          finished_at?: string | null
          id?: string
          rows_fetched?: number
          started_at?: string
          status?: string
          suggestions_created?: number
        }
        Relationships: []
      }
      sms_logs: {
        Row: {
          client_contact: string | null
          client_name: string | null
          created_at: string
          error: string | null
          id: string
          message: string
          phone: string
          response: Json | null
          source: string | null
          specialist_id: string | null
          specialist_name: string | null
          status: string
          triggered_by: string | null
          used_function: string | null
        }
        ComputedFields: never
        Insert: {
          client_contact?: string | null
          client_name?: string | null
          created_at?: string
          error?: string | null
          id?: string
          message: string
          phone: string
          response?: Json | null
          source?: string | null
          specialist_id?: string | null
          specialist_name?: string | null
          status: string
          triggered_by?: string | null
          used_function?: string | null
        }
        Update: {
          client_contact?: string | null
          client_name?: string | null
          created_at?: string
          error?: string | null
          id?: string
          message?: string
          phone?: string
          response?: Json | null
          source?: string | null
          specialist_id?: string | null
          specialist_name?: string | null
          status?: string
          triggered_by?: string | null
          used_function?: string | null
        }
        Relationships: []
      }
      social_shares: {
        Row: {
          blog_post_id: string
          created_at: string
          error_message: string | null
          id: string
          platform: string
          shared_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          blog_post_id: string
          created_at?: string
          error_message?: string | null
          id?: string
          platform: string
          shared_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          blog_post_id?: string
          created_at?: string
          error_message?: string | null
          id?: string
          platform?: string
          shared_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_shares_blog_post_id_fkey"
            columns: ["blog_post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_admin_notes: {
        Row: {
          created_at: string
          created_by: string | null
          created_by_name: string | null
          id: string
          note: string
          specialist_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: string
          note: string
          specialist_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: string
          note?: string
          specialist_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_admin_notes_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_admin_notes_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_applications: {
        Row: {
          about: string | null
          city: string | null
          created_at: string
          education: string | null
          email: string
          experience: string | null
          handled_by: string | null
          handled_by_user_id: string | null
          id: string
          message: string | null
          name: string
          notes: string | null
          phone: string | null
          source: string
          specialty: string | null
          status: string
          subject: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          about?: string | null
          city?: string | null
          created_at?: string
          education?: string | null
          email: string
          experience?: string | null
          handled_by?: string | null
          handled_by_user_id?: string | null
          id?: string
          message?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          source?: string
          specialty?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
        }
        Update: {
          about?: string | null
          city?: string | null
          created_at?: string
          education?: string | null
          email?: string
          experience?: string | null
          handled_by?: string | null
          handled_by_user_id?: string | null
          id?: string
          message?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          source?: string
          specialty?: string | null
          status?: string
          subject?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      specialist_instagram_posts: {
        Row: {
          about_url: string | null
          cover_url: string | null
          created_at: string
          error_message: string | null
          expertise_url: string | null
          generated_at: string | null
          id: string
          specialist_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          about_url?: string | null
          cover_url?: string | null
          created_at?: string
          error_message?: string | null
          expertise_url?: string | null
          generated_at?: string | null
          id?: string
          specialist_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          about_url?: string | null
          cover_url?: string | null
          created_at?: string
          error_message?: string | null
          expertise_url?: string | null
          generated_at?: string | null
          id?: string
          specialist_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_instagram_posts_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: true
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_instagram_posts_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: true
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_profile_videos: {
        Row: {
          byte_size: number
          created_at: string
          filename: string
          id: string
          mime_type: string
          moderation_status: string
          reviewed_at: string | null
          reviewed_by: string | null
          specialist_id: string
          status: string
          storage_path: string
          updated_at: string
          uploaded_by: string
        }
        ComputedFields: never
        Insert: {
          byte_size: number
          created_at?: string
          filename: string
          id?: string
          mime_type: string
          moderation_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          specialist_id: string
          status?: string
          storage_path: string
          updated_at?: string
          uploaded_by: string
        }
        Update: {
          byte_size?: number
          created_at?: string
          filename?: string
          id?: string
          mime_type?: string
          moderation_status?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          specialist_id?: string
          status?: string
          storage_path?: string
          updated_at?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_profile_videos_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_profile_videos_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_publication_events: {
        Row: {
          active: boolean
          actor_id: string
          created_at: string
          id: string
          reason: string
          specialist_id: string
        }
        ComputedFields: never
        Insert: {
          active: boolean
          actor_id: string
          created_at?: string
          id?: string
          reason: string
          specialist_id: string
        }
        Update: {
          active?: boolean
          actor_id?: string
          created_at?: string
          id?: string
          reason?: string
          specialist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_publication_events_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_publication_events_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_publication_permissions: {
        Row: {
          active: boolean
          actor_id: string
          created_at: string
          reason: string
          specialist_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active: boolean
          actor_id: string
          created_at?: string
          reason: string
          specialist_id: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          actor_id?: string
          created_at?: string
          reason?: string
          specialist_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_publication_permissions_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: true
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_publication_permissions_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: true
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_question_notifications: {
        Row: {
          created_at: string
          id: string
          read_at: string | null
          sms_id: string
          specialist_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          read_at?: string | null
          sms_id: string
          specialist_id: string
        }
        Update: {
          created_at?: string
          id?: string
          read_at?: string | null
          sms_id?: string
          specialist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_question_notifications_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "specialist_questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_question_notifications_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_question_notifications_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_questions: {
        Row: {
          asker_name: string
          asker_phone_hash: string | null
          created_at: string
          id: string
          question: string
          reviewed_at: string | null
          reviewed_by: string | null
          specialist_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          asker_name: string
          asker_phone_hash?: string | null
          created_at?: string
          id?: string
          question: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          specialist_id: string
          status?: string
        }
        Update: {
          asker_name?: string
          asker_phone_hash?: string | null
          created_at?: string
          id?: string
          question?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          specialist_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_questions_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_questions_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_referral_codes: {
        Row: {
          code: string
          created_at: string
          id: string
          specialist_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
          specialist_id: string
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          specialist_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_referral_codes_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: true
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_referral_codes_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: true
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_referrals: {
        Row: {
          bonus_applied_at: string | null
          bonus_apply_after: string | null
          bonus_months: number
          bonus_order_id: string | null
          created_at: string
          id: string
          qualified_at: string | null
          referral_code: string
          referred_specialist_id: string
          referrer_specialist_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bonus_applied_at?: string | null
          bonus_apply_after?: string | null
          bonus_months?: number
          bonus_order_id?: string | null
          created_at?: string
          id?: string
          qualified_at?: string | null
          referral_code: string
          referred_specialist_id: string
          referrer_specialist_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          bonus_applied_at?: string | null
          bonus_apply_after?: string | null
          bonus_months?: number
          bonus_order_id?: string | null
          created_at?: string
          id?: string
          qualified_at?: string | null
          referral_code?: string
          referred_specialist_id?: string
          referrer_specialist_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "specialist_referrals_referred_specialist_id_fkey"
            columns: ["referred_specialist_id"]
            isOneToOne: true
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_referrals_referred_specialist_id_fkey"
            columns: ["referred_specialist_id"]
            isOneToOne: true
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_referrals_referrer_specialist_id_fkey"
            columns: ["referrer_specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_referrals_referrer_specialist_id_fkey"
            columns: ["referrer_specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      specialist_tests: {
        Row: {
          created_at: string | null
          custom_message: string | null
          id: string
          is_enabled: boolean | null
          specialist_id: string | null
          test_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          custom_message?: string | null
          id?: string
          is_enabled?: boolean | null
          specialist_id?: string | null
          test_id?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          custom_message?: string | null
          id?: string
          is_enabled?: boolean | null
          specialist_id?: string | null
          test_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "specialist_tests_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_tests_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "specialist_tests_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      specialists: {
        Row: {
          address: string | null
          available_days: string[] | null
          available_time_slots: Json | null
          billing_while_passive: boolean
          bio: string | null
          certifications: string | null
          city: string
          consultation_fee: number | null
          consultation_type: string | null
          created_at: string
          education: string | null
          email: string | null
          experience: number | null
          face_to_face_consultation: boolean | null
          faq: string | null
          hospital: string | null
          id: string
          interests: string[] | null
          internal_number: string | null
          is_active: boolean | null
          name: string
          online_consultation: boolean | null
          package_price: number | null
          payment_day: number | null
          phone: string | null
          profile_only: boolean
          profile_picture: string | null
          rating: number | null
          referral_signup_code: string | null
          registration_source: string | null
          reviews_count: number | null
          seo_description: string | null
          seo_keywords: string | null
          seo_title: string | null
          slug: string
          specialty: string
          university: string | null
          updated_at: string
          user_id: string | null
          working_hours_end: string | null
          working_hours_start: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          available_days?: string[] | null
          available_time_slots?: Json | null
          billing_while_passive?: boolean
          bio?: string | null
          certifications?: string | null
          city?: string
          consultation_fee?: number | null
          consultation_type?: string | null
          created_at?: string
          education?: string | null
          email?: string | null
          experience?: number | null
          face_to_face_consultation?: boolean | null
          faq?: string | null
          hospital?: string | null
          id?: string
          interests?: string[] | null
          internal_number?: string | null
          is_active?: boolean | null
          name: string
          online_consultation?: boolean | null
          package_price?: number | null
          payment_day?: number | null
          phone?: string | null
          profile_only?: boolean
          profile_picture?: string | null
          rating?: number | null
          referral_signup_code?: string | null
          registration_source?: string | null
          reviews_count?: number | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          slug?: string
          specialty: string
          university?: string | null
          updated_at?: string
          user_id?: string | null
          working_hours_end?: string | null
          working_hours_start?: string | null
        }
        Update: {
          address?: string | null
          available_days?: string[] | null
          available_time_slots?: Json | null
          billing_while_passive?: boolean
          bio?: string | null
          certifications?: string | null
          city?: string
          consultation_fee?: number | null
          consultation_type?: string | null
          created_at?: string
          education?: string | null
          email?: string | null
          experience?: number | null
          face_to_face_consultation?: boolean | null
          faq?: string | null
          hospital?: string | null
          id?: string
          interests?: string[] | null
          internal_number?: string | null
          is_active?: boolean | null
          name?: string
          online_consultation?: boolean | null
          package_price?: number | null
          payment_day?: number | null
          phone?: string | null
          profile_only?: boolean
          profile_picture?: string | null
          rating?: number | null
          referral_signup_code?: string | null
          registration_source?: string | null
          reviews_count?: number | null
          seo_description?: string | null
          seo_keywords?: string | null
          seo_title?: string | null
          slug?: string
          specialty?: string
          university?: string | null
          updated_at?: string
          user_id?: string | null
          working_hours_end?: string | null
          working_hours_start?: string | null
        }
        Relationships: []
      }
      staff_attendance: {
        Row: {
          check_in: string
          check_out: string | null
          created_at: string
          id: string
          staff_name: string
          updated_at: string
          user_id: string
          work_date: string
        }
        ComputedFields: never
        Insert: {
          check_in?: string
          check_out?: string | null
          created_at?: string
          id?: string
          staff_name: string
          updated_at?: string
          user_id: string
          work_date?: string
        }
        Update: {
          check_in?: string
          check_out?: string | null
          created_at?: string
          id?: string
          staff_name?: string
          updated_at?: string
          user_id?: string
          work_date?: string
        }
        Relationships: []
      }
      staff_registrations: {
        Row: {
          address: string | null
          city: string | null
          consultation_types: string[]
          created_at: string
          created_by: string | null
          education: string | null
          email: string | null
          experience_years: number | null
          full_name: string
          id: string
          phone: string | null
          registration_date: string
          specialty: string | null
          staff_name: string
          status: string
          university: string | null
          updated_at: string
          user_role: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          consultation_types?: string[]
          created_at?: string
          created_by?: string | null
          education?: string | null
          email?: string | null
          experience_years?: number | null
          full_name: string
          id?: string
          phone?: string | null
          registration_date?: string
          specialty?: string | null
          staff_name: string
          status?: string
          university?: string | null
          updated_at?: string
          user_role?: string
        }
        Update: {
          address?: string | null
          city?: string | null
          consultation_types?: string[]
          created_at?: string
          created_by?: string | null
          education?: string | null
          email?: string | null
          experience_years?: number | null
          full_name?: string
          id?: string
          phone?: string | null
          registration_date?: string
          specialty?: string | null
          staff_name?: string
          status?: string
          university?: string | null
          updated_at?: string
          user_role?: string
        }
        Relationships: []
      }
      success_statistics: {
        Row: {
          created_at: string
          created_by: string | null
          day: number
          employee_name: string
          employee_surname: string
          id: string
          month: number
          specialists_registered: number
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          day?: number
          employee_name: string
          employee_surname: string
          id?: string
          month: number
          specialists_registered?: number
          updated_at?: string
          year: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          day?: number
          employee_name?: string
          employee_surname?: string
          id?: string
          month?: number
          specialists_registered?: number
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      support_notification_claims: {
        Row: {
          created_at: string
          state: string
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          state?: string
          ticket_id: string
        }
        Update: {
          created_at?: string
          state?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_notification_claims_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: true
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          admin_response: string | null
          category: string
          created_at: string
          description: string
          id: string
          priority: string
          resolved_at: string | null
          resolved_by: string | null
          specialist_email: string
          specialist_id: string
          specialist_name: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_response?: string | null
          category?: string
          created_at?: string
          description: string
          id?: string
          priority?: string
          resolved_at?: string | null
          resolved_by?: string | null
          specialist_email: string
          specialist_id: string
          specialist_name: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          admin_response?: string | null
          category?: string
          created_at?: string
          description?: string
          id?: string
          priority?: string
          resolved_at?: string | null
          resolved_by?: string | null
          specialist_email?: string
          specialist_id?: string
          specialist_name?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      system_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          setting_key: string
          setting_value: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          setting_key: string
          setting_value?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          setting_key?: string
          setting_value?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      test_email_delivery_claims: {
        Row: {
          created_at: string
          result_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          result_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          result_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      test_questions: {
        Row: {
          created_at: string
          id: string
          is_required: boolean
          options: Json | null
          question_text: string
          question_type: string
          step_number: number
          test_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_required?: boolean
          options?: Json | null
          question_text: string
          question_type?: string
          step_number?: number
          test_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_required?: boolean
          options?: Json | null
          question_text?: string
          question_type?: string
          step_number?: number
          test_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_questions_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      test_results: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          id: string
          patient_email: string
          patient_name: string
          patient_user_id: string | null
          results: NonNullable<Json>
          specialist_id: string
          specialty_area: string | null
          status: string
          test_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          created_at?: string
          id?: string
          patient_email: string
          patient_name: string
          patient_user_id?: string | null
          results?: NonNullable<Json>
          specialist_id: string
          specialty_area?: string | null
          status?: string
          test_id: string
          updated_at?: string
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          id?: string
          patient_email?: string
          patient_name?: string
          patient_user_id?: string | null
          results?: NonNullable<Json>
          specialist_id?: string
          specialty_area?: string | null
          status?: string
          test_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "test_results_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_results_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "test_results_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      tests: {
        Row: {
          category: string | null
          content: string | null
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          specialist_id: string | null
          specialty_area: string | null
          status: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          content?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          specialist_id?: string | null
          specialty_area?: string | null
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tests_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tests_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      urgent_referral_notes: {
        Row: {
          created_at: string
          created_by: string | null
          created_by_name: string | null
          id: string
          note: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: string
          note: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          id?: string
          note?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_consent_logs: {
        Row: {
          accepted: boolean
          accepted_at: string
          consent_type: string
          consent_version: string
          document_hash: string | null
          email: string | null
          id: string
          ip_address: string | null
          metadata: Json | null
          source: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          accepted: boolean
          accepted_at?: string
          consent_type: string
          consent_version?: string
          document_hash?: string | null
          email?: string | null
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          source?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          accepted?: boolean
          accepted_at?: string
          consent_type?: string
          consent_version?: string
          document_hash?: string | null
          email?: string | null
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          source?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          created_at: string
          email: string | null
          id: string
          is_approved: boolean
          name: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          is_approved?: boolean
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          is_approved?: boolean
          name?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      uzman_basvurulari: {
        Row: {
          branch: string | null
          call_attempts: number
          created_at: string
          external_id: string | null
          full_name: string
          id: string
          last_called_at: string | null
          lead_date: string | null
          notes: string | null
          phone: string
          source: string | null
          status: string
          updated_at: string
          welcome_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          branch?: string | null
          call_attempts?: number
          created_at?: string
          external_id?: string | null
          full_name: string
          id?: string
          last_called_at?: string | null
          lead_date?: string | null
          notes?: string | null
          phone: string
          source?: string | null
          status?: string
          updated_at?: string
          welcome_sent_at?: string | null
        }
        Update: {
          branch?: string | null
          call_attempts?: number
          created_at?: string
          external_id?: string | null
          full_name?: string
          id?: string
          last_called_at?: string | null
          lead_date?: string | null
          notes?: string | null
          phone?: string
          source?: string | null
          status?: string
          updated_at?: string
          welcome_sent_at?: string | null
        }
        Relationships: []
      }
      website_analytics: {
        Row: {
          created_at: string
          id: string
          ip_address: string | null
          last_active: string
          page_url: string
          referrer: string | null
          session_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          ip_address?: string | null
          last_active?: string
          page_url: string
          referrer?: string | null
          session_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          ip_address?: string | null
          last_active?: string
          page_url?: string
          referrer?: string | null
          session_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      whatsapp_bot_auto_replies: {
        Row: {
          chat_id: string
          created_at: string
          error: string | null
          id: string
          incoming_body: string | null
          intent: string
          is_test: boolean
          phone: string | null
          reply_text: string
          session_name: string
        }
        ComputedFields: never
        Insert: {
          chat_id: string
          created_at?: string
          error?: string | null
          id?: string
          incoming_body?: string | null
          intent: string
          is_test?: boolean
          phone?: string | null
          reply_text: string
          session_name: string
        }
        Update: {
          chat_id?: string
          created_at?: string
          error?: string | null
          id?: string
          incoming_body?: string | null
          intent?: string
          is_test?: boolean
          phone?: string | null
          reply_text?: string
          session_name?: string
        }
        Relationships: []
      }
      whatsapp_bot_sessions: {
        Row: {
          answers: NonNullable<Json>
          city: string | null
          client_name: string | null
          consultation_type: string | null
          created_at: string
          id: string
          is_test: boolean
          last_message_at: string | null
          last_options: Json | null
          last_question: string | null
          lead_id: string | null
          offered_online_fallback: boolean
          phone: string
          selected_specialist_id: string | null
          selection_reason: string | null
          state: string
          therapy_type: string | null
          transcript: NonNullable<Json>
          updated_at: string
          wa_session_name: string | null
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          city?: string | null
          client_name?: string | null
          consultation_type?: string | null
          created_at?: string
          id?: string
          is_test?: boolean
          last_message_at?: string | null
          last_options?: Json | null
          last_question?: string | null
          lead_id?: string | null
          offered_online_fallback?: boolean
          phone: string
          selected_specialist_id?: string | null
          selection_reason?: string | null
          state?: string
          therapy_type?: string | null
          transcript?: NonNullable<Json>
          updated_at?: string
          wa_session_name?: string | null
        }
        Update: {
          answers?: NonNullable<Json>
          city?: string | null
          client_name?: string | null
          consultation_type?: string | null
          created_at?: string
          id?: string
          is_test?: boolean
          last_message_at?: string | null
          last_options?: Json | null
          last_question?: string | null
          lead_id?: string | null
          offered_online_fallback?: boolean
          phone?: string
          selected_specialist_id?: string | null
          selection_reason?: string | null
          state?: string
          therapy_type?: string | null
          transcript?: NonNullable<Json>
          updated_at?: string
          wa_session_name?: string | null
        }
        Relationships: []
      }
      whatsapp_bot_settings: {
        Row: {
          auto_reply_cooldown_minutes: number
          auto_reply_enabled: boolean
          auto_reply_general_text: string
          auto_reply_price_text: string
          auto_reply_test_mode: boolean
          enabled: boolean
          id: string
          notes: string | null
          test_mode: boolean
          updated_at: string
          updated_by: string | null
          urgent_days: number
        }
        ComputedFields: never
        Insert: {
          auto_reply_cooldown_minutes?: number
          auto_reply_enabled?: boolean
          auto_reply_general_text?: string
          auto_reply_price_text?: string
          auto_reply_test_mode?: boolean
          enabled?: boolean
          id?: string
          notes?: string | null
          test_mode?: boolean
          updated_at?: string
          updated_by?: string | null
          urgent_days?: number
        }
        Update: {
          auto_reply_cooldown_minutes?: number
          auto_reply_enabled?: boolean
          auto_reply_general_text?: string
          auto_reply_price_text?: string
          auto_reply_test_mode?: boolean
          enabled?: boolean
          id?: string
          notes?: string | null
          test_mode?: boolean
          updated_at?: string
          updated_by?: string | null
          urgent_days?: number
        }
        Relationships: []
      }
      whatsapp_lines: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          label: string
          phone_number: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          label: string
          phone_number: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          label?: string
          phone_number?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      whatsapp_messages: {
        Row: {
          body: string | null
          chat_id: string
          created_at: string
          from_me: boolean
          has_media: boolean | null
          id: string
          media_type: string | null
          message_id: string | null
          raw_data: Json | null
          sender_name: string | null
          session_name: string
          timestamp: number
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          chat_id: string
          created_at?: string
          from_me?: boolean
          has_media?: boolean | null
          id?: string
          media_type?: string | null
          message_id?: string | null
          raw_data?: Json | null
          sender_name?: string | null
          session_name: string
          timestamp?: number
        }
        Update: {
          body?: string | null
          chat_id?: string
          created_at?: string
          from_me?: boolean
          has_media?: boolean | null
          id?: string
          media_type?: string | null
          message_id?: string | null
          raw_data?: Json | null
          sender_name?: string | null
          session_name?: string
          timestamp?: number
        }
        Relationships: []
      }
    }
    Views: {
      lead_ivr_telemetry: {
        Row: {
          answered_at: string | null
          call_id: string | null
          digit_at: string | null
          end_reason: string | null
          ended_at: string | null
          line: string | null
          observed_at: string | null
          ringing_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "lead_ivr_call_events_call_id_fkey"
            columns: ["call_id"]
            isOneToOne: false
            referencedRelation: "lead_ivr_calls"
            referencedColumns: ["id"]
          },
        ]
      }
      public_reviews: {
        Row: {
          comment: string | null
          created_at: string | null
          id: string | null
          rating: number | null
          reviewer_name: string | null
          specialist_id: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          comment?: string | null
          created_at?: string | null
          id?: string | null
          rating?: number | null
          reviewer_name?: string | null
          specialist_id?: string | null
          status?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string | null
          id?: string | null
          rating?: number | null
          reviewer_name?: string | null
          specialist_id?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "public_specialists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_specialist_id_fkey"
            columns: ["specialist_id"]
            isOneToOne: false
            referencedRelation: "specialists"
            referencedColumns: ["id"]
          },
        ]
      }
      public_specialists: {
        Row: {
          address_summary: string | null
          bio: string | null
          city: string | null
          consultation_fee: number | null
          consultation_type: string | null
          education: string | null
          experience: number | null
          face_to_face_consultation: boolean | null
          hospital: string | null
          id: string | null
          name: string | null
          online_consultation: boolean | null
          profile_picture: string | null
          rating: number | null
          reviews_count: number | null
          slug: string | null
          specialty: string | null
        }
        ComputedFields: never
        Insert: {
          address_summary?: never
          bio?: string | null
          city?: string | null
          consultation_fee?: number | null
          consultation_type?: string | null
          education?: string | null
          experience?: number | null
          face_to_face_consultation?: boolean | null
          hospital?: string | null
          id?: string | null
          name?: string | null
          online_consultation?: boolean | null
          profile_picture?: string | null
          rating?: number | null
          reviews_count?: number | null
          slug?: string | null
          specialty?: string | null
        }
        Update: {
          address_summary?: never
          bio?: string | null
          city?: string | null
          consultation_fee?: number | null
          consultation_type?: string | null
          education?: string | null
          experience?: number | null
          face_to_face_consultation?: boolean | null
          hospital?: string | null
          id?: string | null
          name?: string | null
          online_consultation?: boolean | null
          profile_picture?: string | null
          rating?: number | null
          reviews_count?: number | null
          slug?: string | null
          specialty?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      admin_get_client_referrals: {
        Args: { p_year: number }
        Returns: {
          client_contact: string | null
          client_name: string | null
          client_surname: string | null
          consultation_type: string | null
          created_at: string
          id: string
          is_referred: boolean
          month: number
          notes: string | null
          referral_count: number
          referred_at: string | null
          referred_by: string | null
          specialist_id: string
          updated_at: string
          year: number
        }[]
        SetofOptions: {
          from: "*"
          to: "client_referrals"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      admin_update_client_referral_notes: {
        Args: {
          p_month: number
          p_notes: string
          p_specialist_id: string
          p_year: number
        }
        Returns: {
          client_contact: string | null
          client_name: string | null
          client_surname: string | null
          consultation_type: string | null
          created_at: string
          id: string
          is_referred: boolean
          month: number
          notes: string | null
          referral_count: number
          referred_at: string | null
          referred_by: string | null
          specialist_id: string
          updated_at: string
          year: number
        }
        SetofOptions: {
          from: "*"
          to: "client_referrals"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_update_specialist_slug: {
        Args: { p_new_slug: string; p_specialist_id: string }
        Returns: Json
      }
      admin_update_specialist_slug_impl: {
        Args: { p_new_slug: string; p_specialist_id: string }
        Returns: Json
      }
      appointment_contact_blocked: {
        Args: { p_email: string; p_name: string; p_phone: string }
        Returns: boolean
      }
      appointment_phone_book: {
        Args: { p_appointment: Json; p_proof_hash: string }
        Returns: string
      }
      appointment_phone_send: {
        Args: {
          p_code_hash: string
          p_email: string
          p_id: string
          p_name: string
          p_phone: string
        }
        Returns: string
      }
      appointment_phone_verify: {
        Args: { p_code_hash: string; p_id: string; p_proof_hash: string }
        Returns: boolean
      }
      attach_dietitian_intake_forms_v1: {
        Args: { p_specialist: string }
        Returns: number
      }
      attach_signup_identity_to_analytics: {
        Args: {
          p_ref_code?: string
          p_session_id: string
          p_specialist_email: string
          p_specialist_user_id: string
        }
        Returns: undefined
      }
      auto_confirm_bank_notification: {
        Args: { p_amount: number; p_order_id: string; p_reference: string }
        Returns: Json
      }
      backup_client_referrals: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      can_manage_users: { Args: { target_user_id?: string }; Returns: boolean }
      check_admin_login_block: {
        Args: { p_email: string }
        Returns: {
          attempts_remaining: number
          blocked_until: string
          is_blocked: boolean
        }[]
      }
      claim_test_email_delivery: {
        Args: { p_result: string; p_user: string }
        Returns: boolean
      }
      cleanup_expired_otps: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_backups: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      client_ip_from_headers: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      confirm_bank_transfer: {
        Args: {
          p_amount: number
          p_bank_reference: string
          p_order_id: string
          p_specialist_id: string
          p_statement_checked: boolean
        }
        Returns: Json
      }
      confirm_bank_transfer_server: {
        Args: {
          p_actor_id: string
          p_amount: number
          p_bank_reference: string
          p_order_id: string
          p_specialist_id: string
          p_statement_checked: boolean
        }
        Returns: Json
      }
      consume_admin_login_challenge: {
        Args: { p_expires_at: string; p_nonce_hash: string }
        Returns: boolean
      }
      consume_patient_contact: {
        Args: { p_token_hash: string; p_user_id: string }
        Returns: Json
      }
      consume_specialist_otp: {
        Args: { p_code: string; p_phone: string }
        Returns: string
      }
      create_full_database_backup: {
        Args: {
          p_backup_type?: string
          p_created_by?: string
          p_notes?: string
        }
        Returns: number
      }
      create_full_database_backup_impl: {
        Args: {
          p_backup_type?: string
          p_created_by?: string
          p_notes?: string
        }
        Returns: number
      }
      create_specialist_profile: {
        Args: { p_specialist_id: string; p_user_id: string }
        Returns: undefined
      }
      create_test_ad_visit: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      current_partner_id: { Args: Record<PropertyKey, never>; Returns: string }
      extract_first_int: { Args: { p_text: string }; Returns: number }
      generate_specialist_slug: { Args: { p_name: string }; Returns: string }
      generate_unique_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_ad_attribution_completeness: {
        Args: { p_from: string; p_to: string }
        Returns: {
          attributed_leads: number
          attributed_paid: number
          attributed_registrations: number
          attributed_visits: number
          eligible_leads: number
          eligible_paid: number
          eligible_registrations: number
          eligible_visits: number
        }[]
      }
      get_ad_attribution_coverage: {
        Args: {
          p_from: string
          p_level?: string
          p_parent?: string
          p_to: string
        }
        Returns: {
          attribution_started_at: string
          entity_id: string
          tracked_active_days: number
          tracked_spend: number
          tracked_visits: number
        }[]
      }
      get_ad_performance: {
        Args: {
          p_from: string
          p_level?: string
          p_model?: string
          p_parent?: string
          p_to: string
        }
        Returns: {
          active_days: number
          campaign_id: string
          checkouts: number
          clicks: number
          creative_id: string
          entity_id: string
          entity_name: string
          gross_revenue: number
          impressions: number
          leads: number
          link_clicks: number
          meta_leads: number
          paid: number
          parent_id: string
          profiles: number
          qualified: number
          qualified_paid: number
          refund_amount: number
          registrations: number
          revenue: number
          spend: number
          thumbnail_url: string
          visits: number
        }[]
      }
      get_attribution_debug: {
        Args: Record<PropertyKey, never>
        Returns: {
          ad_id: string
          ad_name: string
          adset_id: string
          campaign_id: string
          campaign_name: string
          checkout_at: string
          first_source: string
          has_fbc: boolean
          has_fbclid: boolean
          has_fbp: boolean
          is_test: boolean
          last_source: string
          paid_amount: number
          paid_at: string
          registered_at: string
          session_id: string
          user_linked: boolean
          visit_at: string
        }[]
      }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_default_time_slots: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_growth_target_revenue: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_growth_target_stats: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_incomplete_registrations: {
        Args: { p_days?: number }
        Returns: {
          created_at: string
          email: string
          followup_updated_at: string
          name: string
          note: string
          phone: string
          reminders_sent: number
          status: string
          user_id: string
        }[]
      }
      get_lead_intelligence: {
        Args: { p_days?: number }
        Returns: {
          capacity: number
          city: string
          created_at: string
          email: string
          intent: number
          lead_class: string
          meta_ad_id: string
          meta_adset_id: string
          meta_campaign_id: string
          name: string
          paid: boolean
          phone: string
          professional: number
          revenue: number
          score: number
          signals: string[]
          specialty: string
          stage: string
          user_id: string
          utm_campaign: string
          utm_content: string
          utm_source: string
        }[]
      }
      get_my_panel_access: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          is_approved: boolean
          name: string
          role: Database["public"]["Enums"]["user_role"]
        }[]
      }
      get_my_referral_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          code: string
          granted_referrals: number
          pending_bonus_months: number
          qualified_referrals: number
          total_bonus_months: number
          total_referrals: number
        }[]
      }
      get_my_referred_specialists: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          email: string
          id: string
          is_active: boolean
          name: string
        }[]
      }
      get_order_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          approved_count: number
          pending_amount: number
          pending_count: number
          total_amount: number
          total_count: number
        }[]
      }
      get_public_reviews: {
        Args: { p_limit?: number; p_specialist_id?: string }
        Returns: {
          comment: string
          created_at: string
          id: string
          rating: number
          reviewer_display_name: string
          reviewer_name: string
          specialist_id: string
          specialist_name: string
          specialist_specialty: string
          status: string
        }[]
      }
      get_public_specialist_by_slug: {
        Args: { p_slug: string }
        Returns: {
          address: string
          available_days: string[]
          available_time_slots: Json
          bio: string
          certifications: string
          city: string
          consultation_fee: number
          consultation_type: string
          education: string
          email: string
          experience: number
          face_to_face_consultation: boolean
          faq: string
          hospital: string
          id: string
          interests: string[]
          name: string
          online_consultation: boolean
          phone: string
          profile_picture: string
          rating: number
          reviews_count: number
          seo_description: string
          seo_keywords: string
          seo_title: string
          slug: string
          specialty: string
          university: string
          user_id: string
          working_hours_end: string
          working_hours_start: string
        }[]
      }
      get_public_specialists: {
        Args: Record<PropertyKey, never>
        Returns: {
          address_summary: string
          bio: string
          city: string
          consultation_fee: number
          consultation_type: string
          education: string
          experience: number
          face_to_face_consultation: boolean
          hospital: string
          id: string
          name: string
          online_consultation: boolean
          profile_picture: string
          rating: number
          reviews_count: number
          slug: string
          specialty: string
        }[]
      }
      get_referrer_by_code: {
        Args: { p_code: string }
        Returns: {
          code: string
          referrer_id: string
          referrer_name: string
        }[]
      }
      get_registration_funnel: {
        Args: { p_cohort?: string; p_dim?: string }
        Returns: {
          grp: string
          measurable: boolean
          n: number
          stage: string
          stage_order: number
        }[]
      }
      get_seo_page_engagement: {
        Args: { _days?: number }
        Returns: {
          avg_seconds: number
          bounce_rate: number
          median_seconds: number
          path: string
          search_views: number
          views: number
        }[]
      }
      get_specialist_basic_info: {
        Args: Record<PropertyKey, never>
        Returns: {
          bio: string
          city: string
          experience: number
          face_to_face_consultation: boolean
          id: string
          name: string
          online_consultation: boolean
          profile_picture: string
          rating: number
          reviews_count: number
          slug: string
          specialty: string
          user_id: string
        }[]
      }
      get_specialist_follower_count: {
        Args: { p_specialist_id: string }
        Returns: number
      }
      has_receipted_advertising_consent: {
        Args: { p_user: string }
        Returns: boolean
      }
      has_reels_team_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      health_test_commit: {
        Args: {
          p_answers: Json
          p_capability_hash: string
          p_contact: string
          p_name: string
          p_operation: string
          p_user: string
        }
        Returns: string
      }
      health_test_prepare: {
        Args: {
          p_capability_hash: string
          p_consent_hash: string
          p_disclosure_hash: string
          p_specialist: string
          p_test: string
          p_user: string
          p_version: string
        }
        Returns: string
      }
      health_test_withdraw: {
        Args: { p_capability_hash: string; p_operation: string; p_user: string }
        Returns: boolean
      }
      invoice_queue_update_only: {
        Args: { new_row: Json; old_row: Json }
        Returns: boolean
      }
      invoke_twitter_share_after_may1: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      is_admin_or_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_admin_or_staff_user: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_admin_user: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_following_specialist: {
        Args: { p_specialist_id: string }
        Returns: boolean
      }
      is_patient_user: { Args: { p_user_id: string }; Returns: boolean }
      is_specialist_booking_closed: {
        Args: { p_specialist_id: string }
        Returns: boolean
      }
      is_specialist_owner: {
        Args: { _specialist_user_id: string }
        Returns: boolean
      }
      is_user_approved: { Args: { user_id: string }; Returns: boolean }
      issue_specialist_otp: {
        Args: { p_code: string; p_phone: string; p_user_id: string }
        Returns: boolean
      }
      link_partner_user: {
        Args: { p_email: string; p_partner_id: string }
        Returns: boolean
      }
      list_client_referrals_backups: {
        Args: Record<PropertyKey, never>
        Returns: {
          backup_timestamp: string
          record_count: number
        }[]
      }
      list_database_backups: {
        Args: Record<PropertyKey, never>
        Returns: {
          backup_status: string
          backup_timestamp: string
          backup_type: string
          created_by: string
          id: number
          notes: string
          tables_count: number
          total_records: number
        }[]
      }
      list_database_backups_impl: {
        Args: Record<PropertyKey, never>
        Returns: {
          backup_status: string
          backup_timestamp: string
          backup_type: string
          created_by: string
          id: number
          notes: string
          tables_count: number
          total_records: number
        }[]
      }
      merge_duplicate_client_referrals: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      my_registration_staff_name: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      normalize_phone_digits: { Args: { _phone: string }; Returns: string }
      normalize_ref_code: { Args: { p_text: string }; Returns: string }
      notify_search_engines_async: {
        Args: { _id?: string; _slug?: string; _type: string }
        Returns: undefined
      }
      owns_payment_email: { Args: { p_email: string }; Returns: boolean }
      paid_revenue_by_email: {
        Args: Record<PropertyKey, never>
        Returns: {
          amt: number
          em: string
          first_paid_at: string
        }[]
      }
      panel_admin_call_ok: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      panel_gate_ok: { Args: Record<PropertyKey, never>; Returns: boolean }
      prepare_patient_contact: {
        Args: {
          p_specialist_id: string
          p_token_hash: string
          p_user_id: string
        }
        Returns: Json
      }
      record_failed_admin_login: {
        Args: { p_email: string; p_ip_address?: string }
        Returns: {
          attempts_remaining: number
          blocked_until: string
          is_now_blocked: boolean
        }[]
      }
      record_ivr_telemetry: {
        Args: {
          p_call_id: string
          p_event_key: string
          p_kind: string
          p_line: string
          p_occurred_at: string
          p_reason?: string
        }
        Returns: boolean
      }
      reels_claim_notice: { Args: Record<PropertyKey, never>; Returns: Json }
      reels_list_jobs_server: {
        Args: {
          p_actor: string
          p_limit?: number
          p_offset?: number
          p_search?: string
        }
        Returns: Json
      }
      reels_stop_if_drained: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reels_sync_jobs: { Args: { p_baseline?: boolean }; Returns: number }
      register_garanti_checkout: {
        Args: { _order_id: string; _token_hash: string }
        Returns: boolean
      }
      register_partner_referral:
        | {
            Args: {
              p_referral_code: string
              p_specialist_email: string
              p_specialist_name: string
              p_specialist_phone: string
              p_specialist_user_id: string
            }
            Returns: string
          }
        | {
            Args: {
              p_landing_url?: string
              p_referral_code: string
              p_session_id?: string
              p_specialist_email: string
              p_specialist_name: string
              p_specialist_phone: string
              p_specialist_user_id: string
            }
            Returns: string
          }
      registration_staff_for: { Args: { _uid: string }; Returns: string }
      release_appointment_to_specialist: {
        Args: { p_appointment_id: string }
        Returns: {
          admin_released_at: string | null
          admin_released_by: string | null
          admin_review_required: boolean
          appointment_date: string
          appointment_time: string
          appointment_type: string
          consultation_topic: string | null
          created_at: string | null
          created_by_specialist: boolean | null
          id: string
          ip_address: string | null
          notes: string | null
          patient_email: string
          patient_name: string
          patient_phone: string
          patient_user_id: string | null
          specialist_id: string | null
          status: string
          updated_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "appointments"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      reserve_profile_video: {
        Args: {
          p_actor: string
          p_filename: string
          p_mime: string
          p_size: number
          p_specialist: string
        }
        Returns: string
      }
      reset_admin_login_attempts: {
        Args: { p_email: string }
        Returns: undefined
      }
      resolve_specialist_slug: {
        Args: { p_slug: string }
        Returns: {
          slug: string
          specialty: string
        }[]
      }
      restore_client_referrals_from_backup: {
        Args: { p_backup_timestamp: string }
        Returns: undefined
      }
      restore_from_backup: {
        Args: { p_backup_id: number; p_table_name?: string }
        Returns: undefined
      }
      restore_from_backup_impl: {
        Args: { p_backup_id: number; p_table_name?: string }
        Returns: undefined
      }
      review_profile_video: {
        Args: { p_actor: string; p_decision: string; p_video: string }
        Returns: boolean
      }
      set_manual_order_approval_internal: {
        Args: { p_action: string; p_order_id: string; p_reason: string }
        Returns: Json
      }
      set_manual_order_approval_server: {
        Args: {
          p_action: string
          p_actor_id: string
          p_order_id: string
          p_reason: string
        }
        Returns: Json
      }
      set_specialist_publication_server: {
        Args: {
          p_active: boolean
          p_actor_id: string
          p_reason: string
          p_specialist_id: string
        }
        Returns: Json
      }
      settle_iyzico_payment: {
        Args: {
          p_amount: number
          p_binding: string
          p_charge_ref: string
          p_currency: string
          p_customer_ref: string
          p_order_id: string
          p_paid_at: string
          p_payment_key: string
          p_session_id?: string
          p_source: string
          p_subscription_ref: string
        }
        Returns: Json
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      specialist_question_submit: {
        Args: {
          p_name: string
          p_proof_hash: string
          p_question: string
          p_specialist_id: string
        }
        Returns: string
      }
      staff_access_status: { Args: Record<PropertyKey, never>; Returns: Json }
      staff_access_window_open: { Args: { p_ts: string }; Returns: boolean }
      staff_hours_ok: { Args: Record<PropertyKey, never>; Returns: boolean }
      track_lead_event: {
        Args: {
          p_event_id?: string
          p_event_name: string
          p_properties?: Json
          p_session_id: string
          p_touch?: Json
        }
        Returns: undefined
      }
      track_verified_lead_event: {
        Args: {
          p_event_id: string
          p_event_name: string
          p_properties?: Json
          p_session_id: string
          p_token: string
          p_touch?: Json
          p_uid: string
        }
        Returns: undefined
      }
      update_registration_analytics: {
        Args: {
          p_click_events: Json
          p_completed: boolean
          p_current_step: number
          p_left?: boolean
          p_session_id: string
          p_step_timestamps: Json
          p_time_on_page: number
        }
        Returns: undefined
      }
      verify_appointment_notification_authority: {
        Args: { p_appointment_id: string; p_token_hash: string }
        Returns: boolean
      }
      verify_internal_cron_token: {
        Args: { p_token: string }
        Returns: boolean
      }
    }
    Enums: {
      user_role:
        | "admin"
        | "specialist"
        | "user"
        | "staff"
        | "legal"
        | "muhasebe"
        | "patient"
        | "partner"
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
      user_role: [
        "admin",
        "specialist",
        "user",
        "staff",
        "legal",
        "muhasebe",
        "patient",
        "partner",
      ],
    },
  },
} as const
