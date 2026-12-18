export type Database = {
  public: {
    Tables: {
      visitor_ID: {
        Row: {
          id: string;
          code: string;
          creation_key: string;
          selections: Record<string, string>;
          question_answers: Array<{
            questionId: string;
            category: string;
            question: string;
            answer: string;
          }>;
          revision: number;
          visitor_name: string;
          hanakotaba: string;
          flowers: string;
          created_at: string;
        };
        Insert: {
          id: string;
          code: string;
          creation_key: string;
          selections: Record<string, string>;
          question_answers?: Array<{
            questionId: string;
            category: string;
            question: string;
            answer: string;
          }>;
          revision?: number;
          visitor_name?: string;
          hanakotaba: string;
          flowers: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          creation_key?: string;
          selections?: Record<string, string>;
          question_answers?: Array<{
            questionId: string;
            category: string;
            question: string;
            answer: string;
          }>;
          revision?: number;
          visitor_name?: string;
          hanakotaba?: string;
          flowers?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
