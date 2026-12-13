import { ReactNode } from "react";

export interface DocDetails {
  slug: string;
  group: string;
  title: string;
  summary: string;
  sections: SectionDetails[];
}

export interface SectionDetails {
  id: string,
  title: string,
  body: ReactNode
}