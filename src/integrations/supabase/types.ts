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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          level: string
          metadata: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          level?: string
          metadata?: NonNullable<Json>
          user_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          level?: string
          metadata?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_runs: {
        Row: {
          actual_cost_usd: number
          agent_id: string
          completed_at: string | null
          created_at: string
          id: string
          input: NonNullable<Json>
          mode: string
          output: NonNullable<Json>
          started_at: string | null
          status: string
          user_id: string
          workflow_run_id: string | null
        }
        ComputedFields: never
        Insert: {
          actual_cost_usd?: number
          agent_id: string
          completed_at?: string | null
          created_at?: string
          id?: string
          input?: NonNullable<Json>
          mode?: string
          output?: NonNullable<Json>
          started_at?: string | null
          status?: string
          user_id: string
          workflow_run_id?: string | null
        }
        Update: {
          actual_cost_usd?: number
          agent_id?: string
          completed_at?: string | null
          created_at?: string
          id?: string
          input?: NonNullable<Json>
          mode?: string
          output?: NonNullable<Json>
          started_at?: string | null
          status?: string
          user_id?: string
          workflow_run_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agent_runs_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_runs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_runs_workflow_run_id_fkey"
            columns: ["workflow_run_id"]
            isOneToOne: false
            referencedRelation: "workflow_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      agents: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          department_id: string
          enabled: boolean
          id: string
          inputs: string[]
          name: string
          outputs: string[]
          provider_required: string
          purpose: string
          slug: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          department_id: string
          enabled?: boolean
          id?: string
          inputs?: string[]
          name: string
          outputs?: string[]
          provider_required?: string
          purpose: string
          slug: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          department_id?: string
          enabled?: boolean
          id?: string
          inputs?: string[]
          name?: string
          outputs?: string[]
          provider_required?: string
          purpose?: string
          slug?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agents_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "departments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics_snapshots: {
        Row: {
          captured_at: string
          created_at: string
          id: string
          metrics: NonNullable<Json>
          publishing_job_id: string | null
          social_account_id: string | null
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          captured_at: string
          created_at?: string
          id?: string
          metrics?: NonNullable<Json>
          publishing_job_id?: string | null
          social_account_id?: string | null
          source?: string
          user_id: string
        }
        Update: {
          captured_at?: string
          created_at?: string
          id?: string
          metrics?: NonNullable<Json>
          publishing_job_id?: string | null
          social_account_id?: string | null
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "analytics_snapshots_publishing_job_fk"
            columns: ["publishing_job_id"]
            isOneToOne: false
            referencedRelation: "publishing_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analytics_snapshots_social_account_id_fkey"
            columns: ["social_account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analytics_snapshots_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      approval_comments: {
        Row: {
          approval_id: string
          body: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approval_id: string
          body: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          approval_id?: string
          body?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "approval_comments_approval_id_fkey"
            columns: ["approval_id"]
            isOneToOne: false
            referencedRelation: "approvals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approval_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      approvals: {
        Row: {
          created_at: string
          decided_at: string | null
          id: string
          status: string
          updated_at: string
          user_id: string
          video_project_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          id?: string
          status?: string
          updated_at?: string
          user_id: string
          video_project_id: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          id?: string
          status?: string
          updated_at?: string
          user_id?: string
          video_project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "approvals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "approvals_video_project_id_fkey"
            columns: ["video_project_id"]
            isOneToOne: true
            referencedRelation: "video_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      competitor_profiles: {
        Row: {
          created_at: string
          handle: string
          id: string
          last_researched_at: string | null
          metrics: NonNullable<Json>
          notes: string | null
          platform: string
          profile_url: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          handle: string
          id?: string
          last_researched_at?: string | null
          metrics?: NonNullable<Json>
          notes?: string | null
          platform: string
          profile_url?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          handle?: string
          id?: string
          last_researched_at?: string | null
          metrics?: NonNullable<Json>
          notes?: string | null
          platform?: string
          profile_url?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "competitor_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      departments: {
        Row: {
          created_at: string
          description: string
          id: string
          name: string
          slug: string
          sort_order: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "departments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      github_agent_tasks: {
        Row: {
          created_at: string
          id: string
          mode: string
          prompt: string
          quality_gates: NonNullable<Json>
          refactor_suggestions: NonNullable<Json>
          repository_name: string
          response: string
          review_findings: NonNullable<Json>
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mode?: string
          prompt: string
          quality_gates?: NonNullable<Json>
          refactor_suggestions?: NonNullable<Json>
          repository_name: string
          response: string
          review_findings?: NonNullable<Json>
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          mode?: string
          prompt?: string
          quality_gates?: NonNullable<Json>
          refactor_suggestions?: NonNullable<Json>
          repository_name?: string
          response?: string
          review_findings?: NonNullable<Json>
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      hooks: {
        Row: {
          created_at: string
          id: string
          score: number | null
          script_id: string
          selected: boolean
          text: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          score?: number | null
          script_id: string
          selected?: boolean
          text: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          score?: number | null
          script_id?: string
          selected?: boolean
          text?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hooks_script_id_fkey"
            columns: ["script_id"]
            isOneToOne: false
            referencedRelation: "scripts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hooks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      integrations: {
        Row: {
          actual_cost_usd: number
          category: string
          config: NonNullable<Json>
          created_at: string
          credential_configured: boolean
          currency: string
          display_name: string
          id: string
          last_health_check_at: string | null
          provider: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actual_cost_usd?: number
          category: string
          config?: NonNullable<Json>
          created_at?: string
          credential_configured?: boolean
          currency?: string
          display_name: string
          id?: string
          last_health_check_at?: string | null
          provider: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          actual_cost_usd?: number
          category?: string
          config?: NonNullable<Json>
          created_at?: string
          credential_configured?: boolean
          currency?: string
          display_name?: string
          id?: string
          last_health_check_at?: string | null
          provider?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "integrations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      media_assets: {
        Row: {
          created_at: string
          id: string
          kind: string
          metadata: NonNullable<Json>
          mime_type: string
          size_bytes: number | null
          storage_path: string
          user_id: string
          video_project_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          metadata?: NonNullable<Json>
          mime_type: string
          size_bytes?: number | null
          storage_path: string
          user_id: string
          video_project_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          metadata?: NonNullable<Json>
          mime_type?: string
          size_bytes?: number | null
          storage_path?: string
          user_id?: string
          video_project_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "media_assets_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_assets_video_project_id_fkey"
            columns: ["video_project_id"]
            isOneToOne: false
            referencedRelation: "video_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string | null
          id: string
          job_title: string | null
          preferences: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id: string
          job_title?: string | null
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          job_title?: string | null
          preferences?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      publishing_jobs: {
        Row: {
          approval_id: string
          created_at: string
          error_message: string | null
          external_post_id: string | null
          id: string
          idempotency_key: string
          published_at: string | null
          scheduled_for: string
          social_account_id: string
          status: string
          updated_at: string
          user_id: string
          video_project_id: string
        }
        ComputedFields: never
        Insert: {
          approval_id: string
          created_at?: string
          error_message?: string | null
          external_post_id?: string | null
          id?: string
          idempotency_key: string
          published_at?: string | null
          scheduled_for: string
          social_account_id: string
          status?: string
          updated_at?: string
          user_id: string
          video_project_id: string
        }
        Update: {
          approval_id?: string
          created_at?: string
          error_message?: string | null
          external_post_id?: string | null
          id?: string
          idempotency_key?: string
          published_at?: string | null
          scheduled_for?: string
          social_account_id?: string
          status?: string
          updated_at?: string
          user_id?: string
          video_project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "publishing_jobs_approval_id_fkey"
            columns: ["approval_id"]
            isOneToOne: false
            referencedRelation: "approvals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "publishing_jobs_social_account_id_fkey"
            columns: ["social_account_id"]
            isOneToOne: false
            referencedRelation: "social_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "publishing_jobs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "publishing_jobs_video_project_id_fkey"
            columns: ["video_project_id"]
            isOneToOne: false
            referencedRelation: "video_projects"
            referencedColumns: ["id"]
          },
        ]
      }
      scripts: {
        Row: {
          body: string
          created_at: string
          fact_check_notes: string | null
          fact_check_status: string
          id: string
          status: string
          title: string
          topic_id: string | null
          updated_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          fact_check_notes?: string | null
          fact_check_status?: string
          id?: string
          status?: string
          title: string
          topic_id?: string | null
          updated_at?: string
          user_id: string
          version?: number
        }
        Update: {
          body?: string
          created_at?: string
          fact_check_notes?: string | null
          fact_check_status?: string
          id?: string
          status?: string
          title?: string
          topic_id?: string | null
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "scripts_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scripts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      social_accounts: {
        Row: {
          account_handle: string | null
          config: NonNullable<Json>
          connected_at: string | null
          created_at: string
          external_account_id: string | null
          id: string
          platform: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_handle?: string | null
          config?: NonNullable<Json>
          connected_at?: string | null
          created_at?: string
          external_account_id?: string | null
          id?: string
          platform: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_handle?: string | null
          config?: NonNullable<Json>
          connected_at?: string | null
          created_at?: string
          external_account_id?: string | null
          id?: string
          platform?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "social_accounts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      topics: {
        Row: {
          created_at: string
          id: string
          metadata: NonNullable<Json>
          rationale: string | null
          score: number | null
          source: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          rationale?: string | null
          score?: number | null
          source?: string
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: NonNullable<Json>
          rationale?: string | null
          score?: number | null
          source?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "topics_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      video_projects: {
        Row: {
          created_at: string
          demo_mode: boolean
          edit_decision_list: NonNullable<Json>
          id: string
          preview_asset_path: string | null
          scheduled_for: string | null
          script_id: string | null
          status: string
          storyboard: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          demo_mode?: boolean
          edit_decision_list?: NonNullable<Json>
          id?: string
          preview_asset_path?: string | null
          scheduled_for?: string | null
          script_id?: string | null
          status?: string
          storyboard?: NonNullable<Json>
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          demo_mode?: boolean
          edit_decision_list?: NonNullable<Json>
          id?: string
          preview_asset_path?: string | null
          scheduled_for?: string | null
          script_id?: string | null
          status?: string
          storyboard?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_projects_script_id_fkey"
            columns: ["script_id"]
            isOneToOne: false
            referencedRelation: "scripts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "video_projects_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_runs: {
        Row: {
          created_at: string
          current_stage: string
          error_message: string | null
          id: string
          mode: string
          stages: NonNullable<Json>
          status: string
          topic_id: string | null
          updated_at: string
          user_id: string
          video_project_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_stage?: string
          error_message?: string | null
          id?: string
          mode?: string
          stages?: NonNullable<Json>
          status?: string
          topic_id?: string | null
          updated_at?: string
          user_id: string
          video_project_id?: string | null
        }
        Update: {
          created_at?: string
          current_stage?: string
          error_message?: string | null
          id?: string
          mode?: string
          stages?: NonNullable<Json>
          status?: string
          topic_id?: string | null
          updated_at?: string
          user_id?: string
          video_project_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workflow_runs_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "topics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_runs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workflow_runs_video_project_id_fkey"
            columns: ["video_project_id"]
            isOneToOne: false
            referencedRelation: "video_projects"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const