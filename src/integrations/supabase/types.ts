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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_label: string | null
          entity_type: string
          id: string
          user_id: string | null
          user_name: string | null
        }
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_label?: string | null
          entity_type: string
          id?: string
          user_id?: string | null
          user_name?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_label?: string | null
          entity_type?: string
          id?: string
          user_id?: string | null
          user_name?: string | null
        }
        Relationships: []
      }
      animal_customer_history: {
        Row: {
          animal_id: string
          changed_at: string
          changed_by: string | null
          customer_id: string | null
          event: string | null
          id: string
          note: string | null
          paid_amount: number
          payment_method: string | null
          price_per_kg: number | null
          reservation_weight: number | null
          slaughtering: number
          status: Database["public"]["Enums"]["animal_status"]
          transaction_date: string | null
          transportation: number
          worker_tip: number
        }
        Insert: {
          animal_id: string
          changed_at?: string
          changed_by?: string | null
          customer_id?: string | null
          event?: string | null
          id?: string
          note?: string | null
          paid_amount?: number
          payment_method?: string | null
          price_per_kg?: number | null
          reservation_weight?: number | null
          slaughtering?: number
          status: Database["public"]["Enums"]["animal_status"]
          transaction_date?: string | null
          transportation?: number
          worker_tip?: number
        }
        Update: {
          animal_id?: string
          changed_at?: string
          changed_by?: string | null
          customer_id?: string | null
          event?: string | null
          id?: string
          note?: string | null
          paid_amount?: number
          payment_method?: string | null
          price_per_kg?: number | null
          reservation_weight?: number | null
          slaughtering?: number
          status?: Database["public"]["Enums"]["animal_status"]
          transaction_date?: string | null
          transportation?: number
          worker_tip?: number
        }
        Relationships: [
          {
            foreignKeyName: "animal_customer_history_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "animal_customer_history_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      animals: {
        Row: {
          barn_id: string | null
          color: string | null
          created_at: string
          created_by: string | null
          current_weight: number | null
          customer_id: string | null
          entry_date: string
          expenses: number
          farm_weight: number | null
          id: string
          notes: string | null
          purchase_price_per_kg: number | null
          receive_weight: number | null
          status: Database["public"]["Enums"]["animal_status"]
          supplier_cost: number | null
          supplier_id: string | null
          supplier_name: string | null
          supplier_paid: number
          tag_number: string
          updated_at: string
        }
        Insert: {
          barn_id?: string | null
          color?: string | null
          created_at?: string
          created_by?: string | null
          current_weight?: number | null
          customer_id?: string | null
          entry_date?: string
          expenses?: number
          farm_weight?: number | null
          id?: string
          notes?: string | null
          purchase_price_per_kg?: number | null
          receive_weight?: number | null
          status?: Database["public"]["Enums"]["animal_status"]
          supplier_cost?: number | null
          supplier_id?: string | null
          supplier_name?: string | null
          supplier_paid?: number
          tag_number: string
          updated_at?: string
        }
        Update: {
          barn_id?: string | null
          color?: string | null
          created_at?: string
          created_by?: string | null
          current_weight?: number | null
          customer_id?: string | null
          entry_date?: string
          expenses?: number
          farm_weight?: number | null
          id?: string
          notes?: string | null
          purchase_price_per_kg?: number | null
          receive_weight?: number | null
          status?: Database["public"]["Enums"]["animal_status"]
          supplier_cost?: number | null
          supplier_id?: string | null
          supplier_name?: string | null
          supplier_paid?: number
          tag_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "animals_barn_id_fkey"
            columns: ["barn_id"]
            isOneToOne: false
            referencedRelation: "barns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "animals_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "animals_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      barn_movements: {
        Row: {
          animal_id: string
          from_barn_id: string | null
          id: string
          moved_at: string
          moved_by: string | null
          notes: string | null
          to_barn_id: string | null
        }
        Insert: {
          animal_id: string
          from_barn_id?: string | null
          id?: string
          moved_at?: string
          moved_by?: string | null
          notes?: string | null
          to_barn_id?: string | null
        }
        Update: {
          animal_id?: string
          from_barn_id?: string | null
          id?: string
          moved_at?: string
          moved_by?: string | null
          notes?: string | null
          to_barn_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "barn_movements_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "barn_movements_from_barn_id_fkey"
            columns: ["from_barn_id"]
            isOneToOne: false
            referencedRelation: "barns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "barn_movements_to_barn_id_fkey"
            columns: ["to_barn_id"]
            isOneToOne: false
            referencedRelation: "barns"
            referencedColumns: ["id"]
          },
        ]
      }
      barns: {
        Row: {
          capacity: number | null
          created_at: string
          id: string
          name: string
          notes: string | null
          updated_at: string
        }
        Insert: {
          capacity?: number | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          updated_at?: string
        }
        Update: {
          capacity?: number | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      batch_weighings: {
        Row: {
          batch_id: string
          calf_count: number | null
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          total_weight: number
          weighing_date: string
        }
        Insert: {
          batch_id: string
          calf_count?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          total_weight: number
          weighing_date: string
        }
        Update: {
          batch_id?: string
          calf_count?: number | null
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          total_weight?: number
          weighing_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "batch_weighings_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "calf_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      calf_batches: {
        Row: {
          barn_id: string | null
          created_at: string
          created_by: string | null
          entry_date: string
          expenses: number
          id: string
          notes: string | null
          purchase_price_per_kg: number | null
          purchase_weight: number | null
          quantity: number
          receive_weight: number
          remaining_quantity: number
          remaining_weight: number
          supplier_id: string | null
          supplier_name: string | null
          supplier_paid: number
          total_cost: number | null
          updated_at: string
        }
        Insert: {
          barn_id?: string | null
          created_at?: string
          created_by?: string | null
          entry_date?: string
          expenses?: number
          id?: string
          notes?: string | null
          purchase_price_per_kg?: number | null
          purchase_weight?: number | null
          quantity: number
          receive_weight: number
          remaining_quantity: number
          remaining_weight: number
          supplier_id?: string | null
          supplier_name?: string | null
          supplier_paid?: number
          total_cost?: number | null
          updated_at?: string
        }
        Update: {
          barn_id?: string | null
          created_at?: string
          created_by?: string | null
          entry_date?: string
          expenses?: number
          id?: string
          notes?: string | null
          purchase_price_per_kg?: number | null
          purchase_weight?: number | null
          quantity?: number
          receive_weight?: number
          remaining_quantity?: number
          remaining_weight?: number
          supplier_id?: string | null
          supplier_name?: string | null
          supplier_paid?: number
          total_cost?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calf_batches_barn_id_fkey"
            columns: ["barn_id"]
            isOneToOne: false
            referencedRelation: "barns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calf_batches_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          address: string | null
          code: string
          created_at: string
          id: string
          name: string
          notes: string | null
          phone: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          code: string
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          code?: string
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      employee_attendance: {
        Row: {
          absence_type: string | null
          created_at: string
          employee_id: string
          id: string
          present: boolean
          recorded_by: string | null
          recorded_by_name: string | null
          work_date: string
        }
        Insert: {
          absence_type?: string | null
          created_at?: string
          employee_id: string
          id?: string
          present?: boolean
          recorded_by?: string | null
          recorded_by_name?: string | null
          work_date: string
        }
        Update: {
          absence_type?: string | null
          created_at?: string
          employee_id?: string
          id?: string
          present?: boolean
          recorded_by?: string | null
          recorded_by_name?: string | null
          work_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_attendance_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_periods: {
        Row: {
          created_at: string
          created_by: string | null
          employee_id: string
          end_date: string | null
          id: string
          start_date: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          employee_id: string
          end_date?: string | null
          id?: string
          start_date: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          employee_id?: string
          end_date?: string | null
          id?: string
          start_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_periods_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          attendance_start_date: string
          created_at: string
          created_by: string | null
          daily_wage: number | null
          id: string
          is_active: boolean
          job_title: string | null
          left_date: string | null
          name: string
          notes: string | null
          phone: string | null
          prev_cash_days: number
          prev_leave_days: number
          start_date: string
          updated_at: string
        }
        Insert: {
          attendance_start_date?: string
          created_at?: string
          created_by?: string | null
          daily_wage?: number | null
          id?: string
          is_active?: boolean
          job_title?: string | null
          left_date?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          prev_cash_days?: number
          prev_leave_days?: number
          start_date?: string
          updated_at?: string
        }
        Update: {
          attendance_start_date?: string
          created_at?: string
          created_by?: string | null
          daily_wage?: number | null
          id?: string
          is_active?: boolean
          job_title?: string | null
          left_date?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          prev_cash_days?: number
          prev_leave_days?: number
          start_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      feed_records: {
        Row: {
          animal_count: number | null
          barn_id: string | null
          cost: number
          created_at: string
          created_by: string | null
          feed_date: string
          feed_type: string
          id: string
          notes: string | null
          quantity: number
          unit: string
        }
        Insert: {
          animal_count?: number | null
          barn_id?: string | null
          cost?: number
          created_at?: string
          created_by?: string | null
          feed_date?: string
          feed_type: string
          id?: string
          notes?: string | null
          quantity: number
          unit?: string
        }
        Update: {
          animal_count?: number | null
          barn_id?: string | null
          cost?: number
          created_at?: string
          created_by?: string | null
          feed_date?: string
          feed_type?: string
          id?: string
          notes?: string | null
          quantity?: number
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "feed_records_barn_id_fkey"
            columns: ["barn_id"]
            isOneToOne: false
            referencedRelation: "barns"
            referencedColumns: ["id"]
          },
        ]
      }
      leave_settlements: {
        Row: {
          balance_after: number
          cash_amount: number | null
          cash_days: number
          created_at: string
          employee_id: string
          id: string
          leave_days: number
          notes: string | null
          recorded_by: string | null
          recorded_by_name: string | null
          settlement_date: string
        }
        Insert: {
          balance_after?: number
          cash_amount?: number | null
          cash_days?: number
          created_at?: string
          employee_id: string
          id?: string
          leave_days?: number
          notes?: string | null
          recorded_by?: string | null
          recorded_by_name?: string | null
          settlement_date?: string
        }
        Update: {
          balance_after?: number
          cash_amount?: number | null
          cash_days?: number
          created_at?: string
          employee_id?: string
          id?: string
          leave_days?: number
          notes?: string | null
          recorded_by?: string | null
          recorded_by_name?: string | null
          settlement_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "leave_settlements_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          is_active: boolean
        }
        Insert: {
          created_at?: string
          email?: string
          full_name?: string
          id: string
          is_active?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
        }
        Relationships: []
      }
      sales: {
        Row: {
          animal_id: string | null
          batch_cost: number | null
          batch_id: string | null
          batch_inventory_weight: number | null
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string
          created_by: string | null
          customer_id: string | null
          id: string
          invoice_number: string | null
          notes: string | null
          paid_amount: number
          payment_method: string | null
          payment_status: Database["public"]["Enums"]["payment_status"]
          price_per_kg: number
          quantity: number
          sale_date: string
          slaughtering: number
          total_price: number | null
          transportation: number
          updated_at: string
          weight: number
          worker_tip: number
        }
        Insert: {
          animal_id?: string | null
          batch_cost?: number | null
          batch_id?: string | null
          batch_inventory_weight?: number | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          id?: string
          invoice_number?: string | null
          notes?: string | null
          paid_amount?: number
          payment_method?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          price_per_kg: number
          quantity?: number
          sale_date?: string
          slaughtering?: number
          total_price?: number | null
          transportation?: number
          updated_at?: string
          weight: number
          worker_tip?: number
        }
        Update: {
          animal_id?: string | null
          batch_cost?: number | null
          batch_id?: string | null
          batch_inventory_weight?: number | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          id?: string
          invoice_number?: string | null
          notes?: string | null
          paid_amount?: number
          payment_method?: string | null
          payment_status?: Database["public"]["Enums"]["payment_status"]
          price_per_kg?: number
          quantity?: number
          sale_date?: string
          slaughtering?: number
          total_price?: number | null
          transportation?: number
          updated_at?: string
          weight?: number
          worker_tip?: number
        }
        Relationships: [
          {
            foreignKeyName: "sales_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "calf_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sales_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_payments: {
        Row: {
          amount: number
          animal_id: string | null
          created_at: string
          id: string
          notes: string | null
          payment_date: string
          recorded_by: string | null
          recorded_by_name: string | null
          supplier_id: string
        }
        Insert: {
          amount: number
          animal_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          payment_date?: string
          recorded_by?: string | null
          recorded_by_name?: string | null
          supplier_id: string
        }
        Update: {
          amount?: number
          animal_id?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          payment_date?: string
          recorded_by?: string | null
          recorded_by_name?: string | null
          supplier_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_payments_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_payments_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string | null
          created_at: string
          created_by: string | null
          id: string
          name: string
          notes: string | null
          phone: string | null
          updated_at: string
        }
        Insert: {
          address?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      treatments: {
        Row: {
          animal_id: string
          created_at: string
          created_by: string | null
          diagnosis: string
          dose: string | null
          first_dose_date: string | null
          id: string
          medicine: string | null
          notes: string | null
          record_type: string
          second_dose_date: string | null
          treatment_date: string
        }
        Insert: {
          animal_id: string
          created_at?: string
          created_by?: string | null
          diagnosis: string
          dose?: string | null
          first_dose_date?: string | null
          id?: string
          medicine?: string | null
          notes?: string | null
          record_type?: string
          second_dose_date?: string | null
          treatment_date?: string
        }
        Update: {
          animal_id?: string
          created_at?: string
          created_by?: string | null
          diagnosis?: string
          dose?: string | null
          first_dose_date?: string | null
          id?: string
          medicine?: string | null
          notes?: string | null
          record_type?: string
          second_dose_date?: string | null
          treatment_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "treatments_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      weight_records: {
        Row: {
          animal_id: string
          created_at: string
          id: string
          notes: string | null
          recorded_at: string
          recorded_by: string | null
          weight: number
        }
        Insert: {
          animal_id: string
          created_at?: string
          id?: string
          notes?: string | null
          recorded_at?: string
          recorded_by?: string | null
          weight: number
        }
        Update: {
          animal_id?: string
          created_at?: string
          id?: string
          notes?: string | null
          recorded_at?: string
          recorded_by?: string | null
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "weight_records_animal_id_fkey"
            columns: ["animal_id"]
            isOneToOne: false
            referencedRelation: "animals"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      animals_in_barn_on: {
        Args: { _barn_id: string; _day: string }
        Returns: number
      }
      cancel_reservation: {
        Args: { _animal_id: string; _reason?: string }
        Returns: undefined
      }
      cancel_sale: {
        Args: { _reason?: string; _sale_id: string }
        Returns: undefined
      }
      employed_on: {
        Args: { _day: string; _employee_id: string }
        Returns: boolean
      }
      employee_current_segment: {
        Args: { _employee_id: string }
        Returns: {
          segment_days: number
          segment_start: string
        }[]
      }
      employee_leave_balance: {
        Args: { _employee_id: string }
        Returns: {
          cash_days: number
          earned_days: number
          leave_taken: number
          remaining: number
          worked_days: number
        }[]
      }
      employee_leave_breakdown: {
        Args: { _employee_id: string }
        Returns: {
          app_cash: number
          app_leave: number
          attendance_days: number
          attendance_start_date: string
          earned_days: number
          historical_days: number
          prev_cash: number
          prev_leave: number
          remaining: number
          start_date: string
          worked_days: number
        }[]
      }
      employee_leave_ledger: {
        Args: { _employee_id: string }
        Returns: {
          added: number
          cash_days: number
          entry_date: string
          kind: string
          leave_days: number
          new_balance: number
          notes: string
          prev_balance: number
          recorded_by_name: string
        }[]
      }
      employee_leave_periods: {
        Args: { _employee_id: string }
        Returns: {
          absent_days: number
          departure_date: string
          last_absent_date: string
          leave_days: number
          other_days: number
          return_date: string
          unpaid_days: number
        }[]
      }
      employees_leave_summary: {
        Args: never
        Returns: {
          cash_days: number
          earned_days: number
          employee_id: string
          leave_taken: number
          remaining: number
          worked_days: number
        }[]
      }
      has_any_role: {
        Args: {
          _roles: Database["public"]["Enums"]["app_role"][]
          _user_id: string
        }
        Returns: boolean
      }
      has_any_users: { Args: never; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      mark_employee_left: {
        Args: { _employee_id: string; _last_date: string }
        Returns: undefined
      }
      reactivate_employee: {
        Args: { _employee_id: string; _start_date: string }
        Returns: undefined
      }
      reserve_animal: {
        Args: { _animal_id: string; _customer_id: string; _note?: string }
        Returns: undefined
      }
      reserve_animal_details: {
        Args: {
          _animal_id: string
          _customer_id: string
          _note?: string
          _paid_amount?: number
          _payment_method?: string
          _price_per_kg: number
          _slaughtering?: number
          _transaction_date?: string
          _transportation?: number
          _weight: number
          _worker_tip?: number
        }
        Returns: undefined
      }
    }
    Enums: {
      animal_status: "available" | "reserved" | "sold"
      app_role: "admin" | "manager" | "worker" | "accountant"
      payment_status: "paid" | "partial" | "unpaid"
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
      animal_status: ["available", "reserved", "sold"],
      app_role: ["admin", "manager", "worker", "accountant"],
      payment_status: ["paid", "partial", "unpaid"],
    },
  },
} as const
