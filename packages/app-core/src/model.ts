export type Role = 'worker' | 'specialist' | 'operator';
export type Value = string | number | boolean | null;
export type Values = Record<string, Value>;
export type Row = { id: string } & Record<string, Value>;
export type Tone = 'blue' | 'teal' | 'amber' | 'rose' | 'grey' | 'violet';

export interface Field {
  key: string;
  label: string;
  type?:
    | 'text'
    | 'number'
    | 'date'
    | 'month'
    | 'period'
    | 'time'
    | 'select'
    | 'bool'
    | 'textarea'
    | 'password'
    | 'email'
    | 'file';
  options?: string[];
  required?: boolean;
  min?: number;
  minLength?: number;
  hint?: string;
}

export interface Outcome {
  toast?: string;
  errors?: Record<string, string>;
  go?: string;
  download?: { name: string; content: string };
  copy?: string;
  openUrl?: string;
  /** An uploaded document to open, by id. */
  file?: string;
}

/** A button. With `fields` or `confirm` it opens a dialog first; `go` navigates to a screen slug. */
export interface Action {
  id: string;
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  title?: string;
  confirm?: string;
  fields?: Field[];
  initial?: Values;
  submitLabel?: string;
  go?: string;
  run?: (values: Values) => Outcome | void;
}

export interface Item {
  id: string;
  title: string;
  sub?: string;
  icon?: string;
  tone?: Tone;
  chip?: string;
  chipTone?: Tone;
  meta?: string;
  group?: string;
  go?: string;
  actions?: Action[];
}

export interface Column {
  key: string;
  label: string;
  /** Show the cell as a coloured chip, using this map from cell text to tone. */
  chips?: Record<string, Tone>;
}

export interface TableRow {
  id: string;
  cells: Record<string, string>;
  group?: string;
  actions?: Action[];
}

type BlockKind =
  | {
      type: 'kpis';
      /** `sample`: an illustrative figure, hidden from a signed-in account. */
      items: {
        label: string;
        value: string;
        hint?: string;
        tone?: Tone;
        go?: string;
        sample?: boolean;
        /** Past figures behind this one, oldest first: drawn as its small line. Never made up. */
        trend?: number[];
      }[];
    }
  | {
      type: 'table';
      id: string;
      title: string;
      columns: Column[];
      rows: TableRow[];
      filters?: string[];
      actions?: Action[];
      note?: string;
    }
  | {
      type: 'list';
      id: string;
      title?: string;
      items: Item[];
      filters?: string[];
      actions?: Action[];
      empty?: string;
      note?: string;
      search?: boolean;
    }
  | { type: 'banner'; tone: Tone; title: string; text?: string; actions?: Action[] }
  | { type: 'steps'; title?: string; steps: string[]; current: number }
  | {
      type: 'chart';
      title: string;
      /** Currency or unit of the figures. */
      unit?: string;
      chart: 'bars' | 'line' | 'donut';
      labels: string[];
      series: { name: string; values: (number | null)[] }[];
      empty?: string;
    }
  | {
      type: 'form';
      id: string;
      title: string;
      fields: Field[];
      values?: Values;
      submit: Action;
      actions?: Action[];
      note?: string;
    }
  | { type: 'text'; title?: string; lines: string[]; mono?: boolean; actions?: Action[] }
  | {
      type: 'toggles';
      title: string;
      items: {
        key: string;
        label: string;
        sub?: string;
        value: boolean;
        set: (value: boolean) => Outcome | void;
      }[];
      note?: string;
    }
  | {
      type: 'chat';
      messages: { id: string; from: 'me' | 'them'; text: string; source?: string }[];
      send: (text: string) => Outcome | void;
      placeholder: string;
      actions?: Action[];
      /** Shown while there is no message yet. */
      intro?: string;
      suggestions?: string[];
    };

/** `sample`: illustrative content, hidden from a signed-in account. */
export type Block = BlockKind & { sample?: boolean };
