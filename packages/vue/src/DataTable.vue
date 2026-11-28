<script setup lang="ts" generic="Row">
import { computed, useId } from "vue";

import { useControlled } from "./composables/useControlled";
import { nextSort, sortRows } from "./lib/display-sort";
import type { DataTableColumn, DataTableSort, DataTableSortDirection } from "./types/display";

/**
 * Table of records with typed columns, optional sorting, and its own scroll area on narrow screens.
 * A cell shows its column's `cell(row)` text, or the slot `cell-<column id>`, which receives
 * `{ row, column }`. Use `v-model:sort` for the sort, or leave it unbound and pass `defaultSort`.
 */
const props = withDefaults(
  defineProps<{
    /** Names the table. Always read by screen readers; shown above the table unless hidden. */
    caption: string;
    isCaptionHidden?: boolean;
    columns: ReadonlyArray<DataTableColumn<Row>>;
    rows: ReadonlyArray<Row>;
    getRowId: (row: Row) => string;
    /** Sort used at first when `v-model:sort` is not bound. */
    defaultSort?: DataTableSort | null;
    /** Shown in place of rows when there are none. */
    emptyMessage?: string;
    /** The sort, as bound by `v-model:sort`; `null` is no sort. While it is bound it is always what shows. */
    sort?: DataTableSort | null;
  }>(),
  { isCaptionHidden: false, defaultSort: null, emptyMessage: "Nothing to show yet." },
);

defineSlots<{ [name: `cell-${string}`]: (slotProps: { row: Row; column: DataTableColumn<Row> }) => unknown }>();

const emit = defineEmits<{
  /** A sortable column's header was pressed. */
  "update:sort": [sort: DataTableSort | null];
}>();
const captionId = useId();
const active = useControlled<DataTableSort | null>(
  () => props.sort,
  props.defaultSort,
  (next) => emit("update:sort", next),
);
const sorted = computed(() => sortRows(props.rows, props.columns, active.value));

function directionOf(column: DataTableColumn<Row>): DataTableSortDirection | undefined {
  return active.value?.columnId === column.id ? active.value.direction : undefined;
}

function ariaSort(column: DataTableColumn<Row>): DataTableSortDirection | "none" | undefined {
  return column.sortValue ? (directionOf(column) ?? "none") : undefined;
}

function toggleSort(columnId: string) {
  active.value = nextSort(active.value, columnId);
}

/** An empty attribute when the flag is on, no attribute when it is off. */
const flag = (isOn: boolean | undefined) => (isOn ? "" : undefined);
</script>

<template>
  <div class="pz-table" role="region" :aria-labelledby="captionId" tabindex="0">
    <table class="pz-table__grid">
      <caption :id="captionId" :class="isCaptionHidden ? 'pz-sr' : 'pz-table__caption'">
        {{ caption }}
      </caption>
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column.id"
            scope="col"
            class="pz-table__head"
            :data-numeric="flag(column.isNumeric)"
            :aria-sort="ariaSort(column)"
          >
            <button v-if="column.sortValue" type="button" class="pz-table__sort" @click="toggleSort(column.id)">
              {{ column.header }}<svg class="pz-table__arrows" viewBox="0 0 10 16" aria-hidden="true">
                <path class="pz-table__arrow" :data-active="flag(directionOf(column) === 'ascending')" d="M5 1 9 6H1Z" />
                <path class="pz-table__arrow" :data-active="flag(directionOf(column) === 'descending')" d="M5 15 1 10h8Z" />
              </svg>
            </button>
            <template v-else>{{ column.header }}</template>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in sorted" :key="getRowId(row)" class="pz-table__row">
          <component
            :is="column.isRowHeader ? 'th' : 'td'"
            v-for="column in columns"
            :key="column.id"
            :scope="column.isRowHeader ? 'row' : undefined"
            class="pz-table__cell"
            :data-numeric="flag(column.isNumeric)"
            :data-row-header="flag(column.isRowHeader)"
          >
            <slot :name="`cell-${column.id}`" :row="row" :column="column">{{ column.cell?.(row) }}</slot>
          </component>
        </tr>
        <tr v-if="sorted.length === 0">
          <td class="pz-table__empty" :colspan="columns.length">{{ emptyMessage }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
