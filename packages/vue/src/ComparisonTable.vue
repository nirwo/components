<script setup lang="ts">
import { computed, useId } from "vue";

import { headingTag } from "./lib/heading";
import type { HeadingLevel } from "./lib/heading";
import type { ComparisonPlan, ComparisonRow } from "./types/sections";

/** Feature-by-plan comparison as a real table. It scrolls sideways when narrow and keeps the feature names in view. */
const props = withDefaults(
  defineProps<{
    heading: string;
    plans: ReadonlyArray<ComparisonPlan>;
    rows: ReadonlyArray<ComparisonRow>;
    /** Header for the first column. Read by screen readers only. */
    featureLabel?: string;
    recommendedLabel?: string;
    includedLabel?: string;
    notIncludedLabel?: string;
    headingLevel?: HeadingLevel;
  }>(),
  {
    featureLabel: "Feature",
    recommendedLabel: "Recommended",
    includedLabel: "Included",
    notIncludedLabel: "Not included",
    headingLevel: 2,
  },
);

const titleId = useId();
const tag = computed(() => headingTag(props.headingLevel));

/** The value of one cell. A missing key means no. */
const cellValue = (row: ComparisonRow, plan: ComparisonPlan) => row.values[plan.id] ?? false;
</script>

<template>
  <section class="pz-section pz-plancompare" :aria-labelledby="titleId">
    <component :is="tag" :id="titleId" class="pz-section__title">{{ heading }}</component>
    <div class="pz-plancompare__scroll" role="region" :aria-labelledby="titleId" tabindex="0">
      <table class="pz-plancompare__table" :aria-labelledby="titleId">
        <thead>
          <tr>
            <th scope="col" class="pz-plancompare__corner">
              <span class="pz-sr">{{ featureLabel }}</span>
            </th>
            <th
              v-for="plan in plans"
              :key="plan.id"
              scope="col"
              class="pz-plancompare__col"
              :data-recommended="plan.isRecommended ? '' : undefined"
            >
              <span v-if="plan.isRecommended" class="pz-plancompare__flag">
                <span class="pz-badge" data-tone="spark">{{ recommendedLabel }}</span>
              </span>
              {{ plan.name }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.feature">
            <th scope="row" class="pz-plancompare__feature">{{ row.feature }}</th>
            <td
              v-for="plan in plans"
              :key="plan.id"
              class="pz-plancompare__cell"
              :data-recommended="plan.isRecommended ? '' : undefined"
            >
              <template v-if="typeof cellValue(row, plan) === 'string'">{{ cellValue(row, plan) }}</template>
              <template v-else>
                <span class="pz-mark" :data-included="cellValue(row, plan)" aria-hidden="true" />
                <span class="pz-sr">{{ cellValue(row, plan) ? includedLabel : notIncludedLabel }}</span>
              </template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
