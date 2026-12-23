import type { DeptBlock } from "./department-content";

/** A table of label → value rows, e.g. "Sanctioned strength — 104 cadets". */
export type FactsBlock = {
  kind: "facts";
  heading: string;
  icon?: string;
  intro?: string;
  items: { label: string; value: string }[];
  half?: boolean;
};

/** A list of people: coordinators, officers, committee members. */
export type PeopleBlock = {
  kind: "people";
  heading: string;
  icon?: string;
  intro?: string;
  /** `position` is the post held (Convener, Unit I); `role` the designation. */
  items: { name: string; role: string; position?: string }[];
  half?: boolean;
};

/**
 * Every block an admin can build a page from. Department pages use the three
 * `DeptBlock` kinds; activity pages use all five.
 */
export type ContentBlock = DeptBlock | FactsBlock | PeopleBlock;
export type BlockKind = ContentBlock["kind"];
