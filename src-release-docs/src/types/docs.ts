import { ReactNode } from "react";

export interface Doc {
  slug: string;
  group: string;
  title: string;
  summary: string;
  sections: { id: string; title: string; body: ReactNode }[];
}