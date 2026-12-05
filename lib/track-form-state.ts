import type { TrackField } from "./data/admin";

export type FormState = {
  errors?: Partial<Record<TrackField, string>>;
  message?: string;
  values?: Record<string, string>;
  ok?: { message: string; redirect?: string };
};
