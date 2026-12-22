# Forms

Every field takes an optional `v-model` and works without one: leave it unbound and pass
`default-value` for the starting value. The value updates on every change, like a native input.

Where the root element is a wrapper (Select, Textarea, NumberStepper, TagInput, FileDrop,
SearchField, PasswordField), `class` and `style` stay on the wrapper and every other attribute and
listener (`name`, `required`, `disabled`, `placeholder`, `autocomplete`, `@blur`, ...) goes to the
native control, so the fields submit with a plain `<form>`. RadioCards, Rating and OtpInput render
a `<fieldset>`, which receives the attributes (`disabled` on it disables the group).

- `disabled` disables the whole component, not only the native control: NumberStepper's two buttons,
  TagInput's remove buttons and FileDrop's drop zone go off with it.
- `id` (a prop on Select, Textarea, NumberStepper, TagInput, SearchField and PasswordField) replaces the
  generated id on the control, and the label and the hint follow it.
- `aria-describedby` is merged: your ids come first, then the field's hint or error. `aria-invalid` is
  kept unless the field has an `error`, which always marks it invalid.
- A parent that binds a value one-way and does not accept a change (`:model-value` without updating it)
  keeps the control showing the model: Field, Checkbox, Switch, Segmented, RadioCards, Rating, Select and
  Slider put the model's value back on the next tick.

Types are exported from `src/types/forms.ts`: `SelectOption`, `RadioCardOption`,
`PasswordStrength`, `PasswordStrengthLabels`.

## `<Select>`

```vue
<Select v-model="category" label="Episode category" name="category" :options="categories" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `hint` | `string` | | Help text under the field. |
| `error` | `string` | | Replaces the hint and marks the select invalid. |
| `options` | `SelectOption[]` (`{ value, label, isDisabled? }`) | | Choices to list. |
| `placeholder` | `string` | | First, unselectable choice shown until one is picked. |
| `defaultValue` | `string` | | Starting value when `v-model` is unbound. |
| `id` | `string` | generated | Id of the `<select>`. |

- `v-model`: `string`. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value. Stays `undefined` until a choice is made if nothing sets it.
- Slots: default, for `<optgroup>` / `<option>` markup (React `children`).
- Differs from React: `onValueChange` is `v-model`; native `onChange` is `@change`. With slotted
  options the starting value is applied on mount, not in server-rendered HTML.

## `<Textarea>`

```vue
<Textarea v-model="notes" label="Show notes" name="notes" :maxlength="280" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `hint` | `string` | | Help text. |
| `error` | `string` | | Replaces the hint and marks the textarea invalid. |
| `maxlength` | `number \| string` | | Longest text allowed; shows the live count. |
| `rows` | `number \| string` | `4` | Visible lines. |
| `defaultValue` | `string` | `""` | Starting text when `v-model` is unbound. |
| `id` | `string` | generated | Id of the `<textarea>`. |

- `v-model`: `string`. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value.
- Differs from React: `maxLength` is spelled `maxlength`, as in a Vue template.

## `<RadioCards>`

```vue
<RadioCards v-model="plan" label="Plan" name="plan" :options="plans" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Legend of the group. |
| `options` | `RadioCardOption<T>[]` (`{ value, title, description?, meta?, isDisabled? }`) | required | The cards. |
| `defaultValue` | `T` | | Starting value when `v-model` is unbound. |
| `hint` | `string` | | Help text. |
| `name` | `string` | generated | Form field name. |

- `v-model`: `T` (generic over the option values). A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value.

## `<NumberStepper>`

```vue
<NumberStepper v-model="seats" label="Guest seats" name="seats" :min="1" :max="8" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label; also names the two buttons. |
| `min` | `number` | `0` | Lowest value. |
| `max` | `number` | no limit | Highest value. |
| `step` | `number` | `1` | Size of one step; sets the precision. |
| `defaultValue` | `number` | `min` | Starting value when `v-model` is unbound. |
| `hint` | `string` | | Help text. |
| `error` | `string` | | Replaces the hint and marks the input invalid. |
| `name` | `string` | | Form field name. |
| `isDisabled` | `boolean` | `false` | Disables the input and both buttons. A native `disabled` attribute does the same. |
| `id` | `string` | generated | Id of the `<input>`. |

- `v-model`: `number`. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value. Updates only with usable numbers inside the range; the box reverts on blur.

## `<OtpInput>`

```vue
<OtpInput v-model="code" label="Verification code" name="code" @complete="verify" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Legend naming the group. |
| `length` | `number` | `6` | Number of boxes. |
| `defaultValue` | `string` | `""` | Starting code when `v-model` is unbound. |
| `isAlphanumeric` | `boolean` | `false` | Accept letters as well as digits. |
| `hint` | `string` | | Help text. |
| `error` | `string` | | Replaces the hint and marks the boxes invalid. |
| `name` | `string` | | Submits the whole code in a hidden input of this name. |
| `isDisabled` | `boolean` | `false` | Disables every box. |

- `v-model`: `string`. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value.
- Emits: `complete` (`code: string`) once every box is filled.
- Differs from React: the `name` prop and its hidden input are new.

## `<TagInput>`

```vue
<TagInput v-model="topics" label="Episode topics" name="topics" placeholder="Add a topic" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `defaultValue` | `string[]` | `[]` | Starting tags when `v-model` is unbound. |
| `placeholder` | `string` | | Shown while there are no tags. |
| `hint` | `string` | | Help text. |
| `error` | `string` | | Replaces the hint and marks the input invalid. |
| `maxTags` | `number` | no limit | Stop accepting tags at this many. |
| `name` | `string` | | Submits the tags comma-separated in a hidden input of this name. |
| `id` | `string` | generated | Id of the text `<input>`. |

- `v-model`: `string[]` (a new array on every change). A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value.
- `required` asks for at least one tag: the text box is required only while there are no tags.
- `disabled` disables the text box and every remove button.
- Differs from React: the `name` prop and its hidden input are new.

## `<Rating>`

```vue
<Rating v-model="score" label="How did the recording sound?" name="score" />
<Rating label="Average rating" :model-value="4.4" is-read-only />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Legend, or the spoken label when read-only. |
| `max` | `number` | `5` | Number of stars. |
| `defaultValue` | `number` | `0` | Starting score when `v-model` is unbound. |
| `isReadOnly` | `boolean` | `false` | Show a score, fractions included, instead of asking for one. |
| `name` | `string` | generated | Form field name. |

- `v-model`: `number`. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value.

## `<FileDrop>`

```vue
<FileDrop label="Upload the raw recording" name="recording" accept=".mp3,audio/*" multiple @files-change="onFiles" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | The action, shown as the title. |
| `hint` | `string` | | Limits in plain words. |
| `accept` | `string` | | Same syntax as the native attribute; also enforced on drops. |
| `multiple` | `boolean` | `false` | Allow more than one file. |
| `name` | `string` | | Form field name. |
| `isDisabled` | `boolean` | `false` | Disables picking and dropping. A native `disabled` attribute does the same. |

- No `v-model`: a file input cannot be set from outside.
- Emits: `filesChange` (`files: File[]`); an empty list when the choice is cleared.

## `<SearchField>`

```vue
<SearchField v-model="query" label="Search episodes" name="q" placeholder="Title or number" shortcut="/" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Label of the field. |
| `isLabelHidden` | `boolean` | `false` | Keep the label for screen readers only. |
| `defaultValue` | `string` | `""` | Starting query when `v-model` is unbound. |
| `shortcut` | `string` | | Key hint shown while the field is empty. |
| `id` | `string` | generated | Id of the `<input>`. |

- `v-model`: `string`. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value.
- Slots: `shortcut`, which wins over the prop.

## `<PasswordField>`

```vue
<PasswordField v-model="password" label="Password" name="password" autocomplete="new-password" :strength="score" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `hint` | `string` | | Help text. |
| `error` | `string` | | Replaces the hint and marks the input invalid. |
| `strength` | `0 \| 1 \| 2 \| 3 \| 4` | | Shows the meter; score it yourself. |
| `strengthLabels` | five strings | English names | Names for the scores 0 to 4. |
| `defaultValue` | `string` | `""` | Starting value when `v-model` is unbound. |
| `id` | `string` | generated | Id of the `<input>`. |

- `v-model`: `string`. A bound value always wins: user input only emits `update:modelValue`, and what shows changes only when the parent changes the value.
- Differs from React: React passes native `value` / `onChange`; here it is `v-model` + `defaultValue`.


## Combobox

Searchable autocomplete select with live filtering, clear button, and keyboard navigation (`ArrowUp`/`ArrowDown`/`Home`/`End`/`Enter`/`Escape`).

- **Props:** `label: string`, `options: ComboboxOption[]`, `modelValue?: string`, `defaultValue?: string`, `placeholder?: string`, `hint?: string`, `error?: string`, `emptyMessage?: string`, `isDisabled?: boolean`
- **Emits:** `update:modelValue(value: string)`

## DatePicker

Calendar date picker with month stepping, arrow-key navigation by day and week (`Home`/`End` for the ends of the week, `PageUp`/`PageDown` for months, with `Shift` for years, `Escape` to close), `min`/`max` bounds, and Today/Clear actions.

- **Props:** `label: string`, `modelValue?: string` (`YYYY-MM-DD`), `defaultValue?: string`, `min?: string`, `max?: string`, `placeholder?: string`, `hint?: string`, `error?: string`, `isDisabled?: boolean`
- **Emits:** `update:modelValue(value: string)`
