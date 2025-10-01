import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
})

export type Database = {
  public: {
    Tables: {
      projects: {
        Row: {
          id: string
          title: string
          thumbnail: string
          images: string[]
          tools: string[]
          description: string
          concept: string
          design_story: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          thumbnail: string
          images?: string[]
          tools?: string[]
          description: string
          concept: string
          design_story?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          thumbnail?: string
          images?: string[]
          tools?: string[]
          description?: string
          concept?: string
          design_story?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      instagram_posts: {
        Row: {
          id: string
          image_url: string
          caption: string
          likes: number
          project_url: string | null
          liked_by: string[]
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          image_url: string
          caption: string
          likes?: number
          project_url?: string | null
          liked_by?: string[]
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          image_url?: string
          caption?: string
          likes?: number
          project_url?: string | null
          liked_by?: string[]
          created_at?: string
          updated_at?: string
        }
      }
      comments: {
        Row: {
          id: string
          post_id: string
          author: string
          text: string
          created_at: string
        }
        Insert: {
          id?: string
          post_id: string
          author: string
          text: string
          created_at?: string
        }
        Update: {
          id?: string
          post_id?: string
          author?: string
          text?: string
          created_at?: string
        }
      }
    }
  }
}