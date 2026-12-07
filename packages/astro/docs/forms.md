# Forms

Ten form controls. Each renders a real native control, so it submits with an enclosing `<form>`.
All of them load `src/behaviour/forms.ts` (one script per page). Events bubble from the component's
root element. Runtime state is the caller's: listen for the event, or call the functions exported
by `packages/html/src/forms.js`.

Shared conventions:

- `hint` is the help text under the field; `error` replaces it and marks the control invalid.
- Where the table says "native attributes", anything else you pass (`name`, `required`, `disabled`,
  `placeholder`, `autocomplete`, `form`, `data-*`...) lands on the native control. Use Astro's HTML
  spelling (`maxlength`, `autocomplete`), not React's.
- `value` + `onValueChange` in React is `defaultValue` + the `pz:valuechange` event here.
- Ids are generated. Select, Textarea, SearchField and PasswordField accept an `id` for the native
  control, as in React.

## `<Select>`

```astro
<Select label="Episode category" name="category" defaultValue="design"
  options={[{ value: "business", label: "Business" }, { value: "design", label: "Design" }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `options` | `SelectOption[]` (`{ value, label, isDisabled? }`) | `[]` | Choices to list. |
| `placeholder` | `string` | none | First, unselectable choice; selected when `defaultValue` is unset. |
| `defaultValue` | `string` | none | Value of the option selected at first. |
| `hint`, `error` | `string` | none | See above. |
| native attributes | `HTMLAttributes<"select">` | | Go to the `<select>`. |

- Slots: default, for `<optgroup>`/`<option>` markup after `options` (mark the current one `selected` yourself).
- Events: `pz:valuechange`, detail `{ value: string }`.
- Differs from React: no `value`/`onChange`; `children` is the default slot.

## `<Textarea>`

```astro
<Textarea label="Show notes" name="notes" maxlength={280} hint="Plain text only." />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `defaultValue` | `string` | `""` | Text in the box at first. |
| `maxlength` | `number` | none | Adds the live "typed / limit" count. |
| `rows` | `number` | `4` | Visible lines. |
| `hint`, `error` | `string` | none | See above. |
| native attributes | `HTMLAttributes<"textarea">` | | Go to the `<textarea>`. |

- Events: `pz:valuechange`, detail `{ value: string }`.
- Differs from React: `maxlength` instead of `maxLength`.

## `<RadioCards>`

```astro
<RadioCards label="Plan" name="plan" defaultValue="studio"
  options={[{ value: "solo", title: "Solo", meta: "Free" }, { value: "studio", title: "Studio", description: "Three shows." }]} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Legend of the group. |
| `options` | `RadioCardOption[]` (`{ value, title, description?, meta?, isDisabled? }`) | required | One card each. |
| `defaultValue` | `string` | none | Value of the card selected at first. |
| `hint` | `string` | none | Help text under the cards. |
| `name` | `string` | generated | Form field name. |

- Events: `pz:valuechange`, detail `{ value: string }`.
- Differs from React: not generic over the value type.

## `<NumberStepper>`

```astro
<NumberStepper label="Guest seats" name="seats" min={1} max={8} defaultValue={2} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label; repeated in the two button labels. |
| `min` | `number` | `0` | Lowest value. |
| `max` | `number` | no limit | Highest value. |
| `step` | `number` | `1` | Amount per press; decimals switch the keyboard to decimal. |
| `defaultValue` | `number` | `min` | Number shown at first, clamped to the range. |
| `hint`, `error` | `string` | none | See above. |
| `name` | `string` | none | Form field name. |
| `isDisabled` | `boolean` | `false` | Switches the whole control off. |

- Events: `pz:valuechange`, detail `{ value: number }`.

## `<OtpInput>`

```astro
<OtpInput label="Verification code" name="code" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Legend of the group. |
| `length` | `number` | `6` | Number of boxes. |
| `defaultValue` | `string` | `""` | Code in the boxes at first (cleaned and cut to `length`). |
| `isAlphanumeric` | `boolean` | `false` | Accept letters as well as digits. |
| `hint`, `error` | `string` | none | See above. |
| `isDisabled` | `boolean` | `false` | Disables the fieldset. |
| `name` | `string` | none | Adds `<input type="hidden" data-pz-form-value>` holding the code. |

- Events: `pz:valuechange` on every change and `pz:complete` once every box is filled, both with detail `{ value: string }`.
- Differs from React: `name` is new. The behaviour keeps the hidden input current as the user types.

## `<TagInput>`

```astro
<TagInput label="Episode topics" name="topics" defaultValue={["Pricing"]} placeholder="Add a topic" />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `defaultValue` | `string[]` | `[]` | Tags listed at first. |
| `placeholder` | `string` | none | Shown whenever there are no tags. |
| `maxTags` | `number` | no limit | Stop accepting tags once this many exist. |
| `hint`, `error` | `string` | none | See above. |
| `name` | `string` | none | Adds `<input type="hidden" data-pz-form-value>` holding the tags joined by commas. |

- Events: `pz:valuechange`, detail `{ value: string[] }`.
- Differs from React: `name` is new. The behaviour keeps the hidden input current as tags change.

## `<Rating>`

```astro
<Rating label="How did the recording sound?" name="rating" defaultValue={4} />
<Rating label="Average listener rating" defaultValue={4.4} isReadOnly />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Legend, or the spoken label when read-only. |
| `max` | `number` | `5` | Number of stars. |
| `defaultValue` | `number` | `0` | Score shown at first; 0 means not rated yet. |
| `isReadOnly` | `boolean` | `false` | Display a score, fractions included; submits nothing. |
| `name` | `string` | generated | Form field name. |

- Events: `pz:valuechange`, detail `{ value: number }` (interactive only).

## `<FileDrop>`

```astro
<FileDrop label="Upload the raw recording" name="recording" accept=".mp3,.wav,audio/*" multiple hint="MP3 or WAV, up to 500 MB each." />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | The action, shown as the title. |
| `hint` | `string` | none | Limits in plain words, after the fixed "Drop files here, or press to browse." |
| `accept` | `string` | none | Same syntax as the native attribute. |
| `multiple` | `boolean` | `false` | Allow more than one file. |
| `name` | `string` | none | Form field name. |
| `isDisabled` | `boolean` | `false` | Switches the zone off. |

- Events: `pz:fileschange`, detail `{ files: File[] }`. Dropped files are copied into the real input.

## `<SearchField>`

```astro
<SearchField label="Search episodes" name="q" placeholder="Title or number"><Fragment slot="shortcut">/</Fragment></SearchField>
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Label. |
| `isLabelHidden` | `boolean` | `false` | Keep the label for screen readers only. |
| `defaultValue` | `string` | none | Text in the box at first. |
| native attributes | `HTMLAttributes<"input">` | | Go to the `<input type="search">`. |

- Slots: `shortcut`, the keys that focus the field (shown while it is empty; focusing is up to the page).
- Events: `pz:valuechange`, detail `{ value: string }`, on typing and on clear. The clear button is added by the behaviour.

## `<PasswordField>`

```astro
<PasswordField label="Studio password" name="password" autocomplete="new-password" strength={0} />
```

| Prop | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | required | Visible label. |
| `strength` | `0 \| 1 \| 2 \| 3 \| 4` | none | Renders the strength meter at this score. |
| `strengthLabels` | five strings | English names | Names for the scores 0 to 4. |
| `hint`, `error` | `string` | none | See above. |
| native attributes | `HTMLAttributes<"input">` | | Go to the `<input>` (`type` is fixed). |

- Events: none; listen to the input's own `input` event.
- Runtime: `setPasswordStrength(field, 0-4, labels?)` from `packages/html/src/forms.js`, where `field` is the `.pz-password` element. Pass `strength` first so the meter exists.


## Combobox

Searchable autocomplete select. Emits `pz:change` (`{ value, label }`) on selection or clear.

- **Props:** `label: string`, `options: ComboboxOption[]`, `defaultValue?: string`, `placeholder?: string`, `hint?: string`, `error?: string`, `emptyMessage?: string`, `isDisabled?: boolean`

## DatePicker

Calendar date picker (`YYYY-MM-DD`). Emits `pz:change` (`{ value }`) on selection or clear.

- **Props:** `label: string`, `defaultValue?: string`, `min?: string`, `max?: string`, `placeholder?: string`, `hint?: string`, `error?: string`, `isDisabled?: boolean`
