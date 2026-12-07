# Prism elements: forms

```html
<script type="module" src="@prism/elements/src/forms.js"></script>
```

Shared rules for every tag below:

- `label` is required. Without it the element logs an error and renders nothing.
- The native control is rendered in the light DOM, so it submits with an enclosing `<form>`
  when it has a `name`, and `required` takes part in native validation.
- `error` replaces `hint` and marks the control invalid.
- `value` is the starting value as an attribute and the current value as a property: it follows
  what the user enters. Setting the property re-renders with that value. React's
  `defaultValue` has no counterpart; use `value`.
- Native pass-through attributes use their HTML spelling (`maxlength`, `readonly`,
  `autocomplete`), not React's camelCase.
- Events bubble from inside the host, so listen on the element.

## `<pz-select>`

```html
<pz-select label="Episode category" name="category" value="design" hint="Used in listener apps."
  options='[{"value":"business","label":"Business"},{"value":"design","label":"Design"}]'></pz-select>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Visible label. |
| `hint` | string | | Help text under the field. |
| `error` | string | | Replaces the hint, sets `aria-invalid`. |
| `options` | JSON | `[]` | `[{ value, label, isDisabled? }]`. |
| `placeholder` | string | | First, unselectable choice, selected while `value` is unset. |
| `value` | string | | Selected value. |
| `name`, `autocomplete` | string | | Passed to the `<select>`. |
| `required`, `disabled` | boolean | false | Passed to the `<select>`. |

Children: `<option>` and `<optgroup>` elements are moved into the select after `options`.
Events: `pz:valuechange`, detail `{ value: string }`.

## `<pz-textarea>`

```html
<pz-textarea label="Show notes" name="notes" maxlength="280" hint="Plain text only.">Starting text.</pz-textarea>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Visible label. |
| `hint`, `error` | string | | As above. |
| `value` | string | element text | Text in the box. |
| `rows` | number | 4 | Visible lines. |
| `maxlength` | number | | Limit; also shows the live "typed / limit" count. |
| `minlength` | number | | Passed through. |
| `name`, `placeholder`, `autocomplete` | string | | Passed through. |
| `required`, `disabled`, `readonly` | boolean | false | Passed through. |

Children: plain text is the starting value when `value` is absent (trimmed; not in React).
Events: `pz:valuechange`, detail `{ value: string }`.

## `<pz-radio-cards>`

```html
<pz-radio-cards label="Plan for your studio" name="plan" value="studio" hint="Billed monthly.">
  <script type="application/json" data-prop="options">
    [{ "value": "solo", "title": "Solo", "description": "One show.", "meta": "Free" },
     { "value": "studio", "title": "Studio", "meta": "$18 a month" }]
  </script>
</pz-radio-cards>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Legend of the group. |
| `options` | JSON | `[]` | `[{ value, title, description?, meta?, isDisabled? }]`. |
| `value` | string | | Checked option. |
| `hint` | string | | Help text under the cards. |
| `name` | string | generated | Form field name shared by the radios. |

Events: `pz:valuechange`, detail `{ value: string }`.

## `<pz-number-stepper>`

```html
<pz-number-stepper label="Guest seats" name="seats" min="1" max="8" value="2"></pz-number-stepper>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Visible label, repeated in both button labels. |
| `min` | number | 0 | Lowest value. |
| `max` | number | unlimited | Highest value. |
| `step` | number | 1 | Amount per press; decimals switch the keyboard to decimal. |
| `value` | number | `min` | Current number. |
| `hint`, `error` | string | | As above. |
| `name` | string | | Form field name. |
| `is-disabled` / `isDisabled` | boolean | false | Switches the whole control off. |

Events: `pz:valuechange`, detail `{ value: number }`.

## `<pz-otp-input>`

```html
<pz-otp-input label="Verification code" hint="We emailed you six digits."></pz-otp-input>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Legend of the group. |
| `length` | number | 6 | Number of boxes. |
| `value` | string | `""` | Code so far. |
| `is-alphanumeric` / `isAlphanumeric` | boolean | false | Accept letters as well as digits. |
| `hint`, `error` | string | | As above. |
| `is-disabled` / `isDisabled` | boolean | false | Disables every box. |
| `name` | string | none | Submits the code under this name through a hidden input. |

Events: `pz:valuechange`, detail `{ value: string }`; `pz:complete`, detail `{ value: string }`,
once every box is filled. Unlike React, a `name`
submits the code with an enclosing form.

## `<pz-tag-input>`

```html
<pz-tag-input label="Episode topics" value='["Pricing","Small teams"]' placeholder="Add a topic"></pz-tag-input>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Visible label. |
| `value` | JSON | `[]` | Array of strings. |
| `placeholder` | string | | Shown while there are no tags. |
| `hint`, `error` | string | | As above. |
| `max-tags` / `maxTags` | number | unlimited | Stop accepting tags at this many. |
| `name` | string | none | Submits the tags, comma-separated, under this name through a hidden input. |

Events: `pz:valuechange`, detail `{ value: string[] }`. Unlike React, a `name` submits
the tags with an enclosing form.

## `<pz-rating>`

```html
<pz-rating label="How did the recording sound?" name="rating" value="4"></pz-rating>
<pz-rating label="Average listener rating" value="4.4" is-read-only></pz-rating>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Legend, or the spoken text in read-only mode. |
| `max` | number | 5 | Number of stars. |
| `value` | number | 0 | Score; fractions only show in read-only mode. |
| `is-read-only` / `isReadOnly` | boolean | false | Display a score instead of asking for one. |
| `name` | string | generated | Form field name of the radios. |

Events: `pz:valuechange`, detail `{ value: number }` (interactive mode only).

## `<pz-file-drop>`

```html
<pz-file-drop label="Upload the raw recording" name="recording" accept=".mp3,.wav,audio/*" multiple
  hint="MP3 or WAV, up to 500 MB each."></pz-file-drop>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | The action, shown as the title. |
| `hint` | string | | Limits in plain words, appended to "Drop files here, or press to browse." |
| `accept` | string | | Same syntax as the native attribute. |
| `multiple` | boolean | false | Allow more than one file. |
| `name` | string | | Form field name. |
| `is-disabled` / `isDisabled` | boolean | false | Switches the zone off. |

Events: `pz:fileschange`, detail `{ files: File[] }`. No `value` property. Re-rendering
(changing any attribute) clears the chosen files.

## `<pz-search-field>`

```html
<pz-search-field label="Search episodes" name="q" placeholder="Title or number" shortcut="/"></pz-search-field>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Visible label. |
| `is-label-hidden` / `isLabelHidden` | boolean | false | Keep the label for screen readers only. |
| `value` | string | `""` | Text in the box. |
| `shortcut` | string | | Key hint shown while the field is empty. |
| `name`, `placeholder`, `autocomplete` | string | | Passed to the `<input>`. |
| `required`, `disabled` | boolean | false | Passed to the `<input>`. |

Slots: children with `slot="shortcut"` replace the `shortcut` text (for example `<kbd>` pairs).
Events: `pz:valuechange`, detail `{ value: string }`, on typing and on clear. Focusing the field
on the shortcut key is up to the page.

## `<pz-password-field>`

```html
<pz-password-field label="Studio password" name="password" autocomplete="new-password" strength="0"
  hint="Use at least 10 characters."></pz-password-field>
```

| Name | Type | Default | Meaning |
| --- | --- | --- | --- |
| `label` | string | required | Visible label. |
| `hint`, `error` | string | | As above. |
| `strength` | number | | 0 to 4. Shows the meter; omit for no meter. Score it yourself. |
| `strength-labels` / `strengthLabels` | JSON | English names | Five names for the scores 0 to 4. |
| `value` | string | `""` | Text in the box. |
| `name`, `placeholder`, `autocomplete` | string | | Passed to the `<input>`. |
| `minlength`, `maxlength` | number | | Passed to the `<input>`. |
| `required`, `disabled` | boolean | false | Passed to the `<input>`. |

Events: none of its own; listen for the native `input` event on the element and read
`event.target.value`. While the meter is shown, changing `strength` or `strengthLabels` moves
it in place (through `setPasswordStrength`) without re-rendering, so focus and the typed text
stay. Any other change re-renders and hides the password again.

```js
field.addEventListener("input", (event) => (field.strength = score(event.target.value)));
```


## `<pz-combobox>`

Searchable autocomplete select. Emits `pz:change` (`{ value, label }`).

- **Attributes / properties:** `label`, `options` (JSON `ComboboxOption[]`), `value`, `placeholder`, `hint`, `error`, `empty-message`, `disabled`

## `<pz-datepicker>`

Calendar date picker (`YYYY-MM-DD`). Emits `pz:change` (`{ value }`).

- **Attributes / properties:** `label`, `value`, `min`, `max`, `placeholder`, `hint`, `error`, `disabled`
