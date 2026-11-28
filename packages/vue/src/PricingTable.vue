<script setup lang="ts">
import { computed, ref, useId } from "vue";

import { useControlled } from "./composables/useControlled";
import { useNativeSync } from "./composables/useNativeSync";
import { headingTag } from "./lib/heading";
import type { HeadingLevel } from "./lib/heading";
import { subHeadingTag } from "./lib/sections-heading";
import type { PricingBilling, PricingPlan } from "./types/sections";

const BILLING_PERIODS: ReadonlyArray<PricingBilling> = ["monthly", "yearly"];

/**
 * Plans side by side with a monthly or yearly billing choice. The recommended plan carries the spark colour.
 * Each plan's call to action is the slot named after the plan's `id`; the slot receives `{ item, billing }`.
 * Use `v-model:billing` for the billing period, or leave it unbound and pass `defaultValue`.
 */
const props = withDefaults(
  defineProps<{
    heading: string;
    /** The `#lede` slot wins and takes inline content only. */
    lede?: string;
    /** Two to four plans, cheapest first. */
    plans: ReadonlyArray<PricingPlan>;
    /** Billing period selected at first when `v-model:billing` is not bound. */
    defaultValue?: PricingBilling;
    billingLabel?: string;
    monthlyLabel?: string;
    yearlyLabel?: string;
    /** Short line under the billing choice, e.g. what yearly billing saves. */
    yearlyNote?: string;
    /** Text after each price, per billing period. */
    periodLabels?: Record<PricingBilling, string>;
    recommendedLabel?: string;
    includedLabel?: string;
    notIncludedLabel?: string;
    headingLevel?: HeadingLevel;
    /** The billing period, as bound by `v-model:billing`. While it is bound it is always what shows. */
    billing?: PricingBilling;
  }>(),
  {
    defaultValue: "monthly",
    billingLabel: "Billing",
    monthlyLabel: "Monthly",
    yearlyLabel: "Yearly",
    periodLabels: () => ({ monthly: "per month", yearly: "per month, billed yearly" }),
    recommendedLabel: "Recommended",
    includedLabel: "Included",
    notIncludedLabel: "Not included",
    headingLevel: 2,
  },
);

const emit = defineEmits<{
  /** A billing period was chosen. */
  "update:billing": [billing: PricingBilling];
}>();
const titleId = useId();
const radioName = useId();
const hasSwitched = ref(false);

const billing = useControlled(() => props.billing, props.defaultValue, (next) => emit("update:billing", next));
const billingGroup = ref<HTMLElement | null>(null);
const resync = useNativeSync(billingGroup, (radio) => radio.value === billing.value);
const tag = computed(() => headingTag(props.headingLevel));
const nameTag = computed(() => subHeadingTag(props.headingLevel));
const optionLabels = computed(() => ({ monthly: props.monthlyLabel, yearly: props.yearlyLabel }));
const trackVars = computed(() => ({
  "--pz-n": BILLING_PERIODS.length,
  "--pz-i": Math.max(0, BILLING_PERIODS.indexOf(billing.value)),
}));

function choose(next: PricingBilling) {
  hasSwitched.value = true;
  billing.value = next;
  resync();
}
</script>

<template>
  <section class="pz-section pz-pricing" :aria-labelledby="titleId">
    <div class="pz-pricing__head">
      <div>
        <component :is="tag" :id="titleId" class="pz-section__title">{{ heading }}</component>
        <p v-if="lede || $slots.lede" class="pz-section__lede">
          <slot name="lede">{{ lede }}</slot>
        </p>
      </div>
      <div class="pz-pricing__billing">
        <fieldset ref="billingGroup" class="pz-seg">
          <legend class="pz-label">{{ billingLabel }}</legend>
          <div class="pz-seg__track" :style="trackVars">
            <span class="pz-seg__thumb" aria-hidden="true" />
            <label v-for="period in BILLING_PERIODS" :key="period" class="pz-seg__option">
              <input type="radio" :name="radioName" :value="period" :checked="period === billing" @change="choose(period)" />
              {{ optionLabels[period] }}
            </label>
          </div>
        </fieldset>
        <p v-if="yearlyNote" class="pz-pricing__saving">{{ yearlyNote }}</p>
      </div>
    </div>
    <ul class="pz-pricing__plans" :style="{ '--pz-n': plans.length }">
      <li
        v-for="(plan, index) in plans"
        :key="plan.id"
        class="pz-pricing__plan"
        :data-recommended="plan.isRecommended ? '' : undefined"
        :data-flush="plans[index - 1]?.isRecommended ? '' : undefined"
      >
        <div>
          <div class="pz-pricing__top">
            <component :is="nameTag" class="pz-pricing__name">{{ plan.name }}</component>
            <span v-if="plan.isRecommended" class="pz-badge" data-tone="spark">{{ recommendedLabel }}</span>
          </div>
          <p v-if="plan.description" class="pz-pricing__about">{{ plan.description }}</p>
        </div>
        <p class="pz-pricing__price">
          <span :key="billing" class="pz-pricing__amount" :data-pop="hasSwitched ? '' : undefined">{{ plan.price[billing] }}</span>
          <span class="pz-pricing__period">{{ periodLabels[billing] }}</span>
        </p>
        <ul class="pz-pricing__features">
          <li v-for="feature in plan.features" :key="feature.label" class="pz-pricing__feature" :data-included="feature.isIncluded">
            <span class="pz-mark" :data-included="feature.isIncluded" aria-hidden="true" />
            <span>
              <span class="pz-sr">{{ feature.isIncluded ? includedLabel : notIncludedLabel }}: </span>{{ feature.label }}
            </span>
          </li>
        </ul>
        <div class="pz-pricing__action"><slot :name="plan.id" :item="plan" :billing="billing" /></div>
      </li>
    </ul>
  </section>
</template>
