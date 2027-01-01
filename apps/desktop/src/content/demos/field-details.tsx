/** Sizes and states of the fields and pickers that their own demo files left out: one variant per tile. */
import { useEffect, useState } from "react";
import { Checkbox, CheckboxGroup, Combobox, ColorPicker, ColorSwatchPicker, DateRangePicker, EditableText, Field, Input, ListBox, ListBoxItem, OTPField, Radio, RadioGroup, Slider, SliderRange, Switch, TagPicker, Textarea, TimeField, type ComboboxOption, type TagOption } from "@area/react";
import { CalendarIcon, ClockIcon, StarIcon } from "@area/icons";

const frame = { inlineSize: "calc(var(--area-space-80) * 3)", maxInlineSize: "100%" };
const percent = (value: number) => `${value}%`;

export const GallerySliderInvalid = () => <Slider aria-label="Label" defaultValue={60} readout={percent} aria-invalid />;
export const GallerySliderTrackSm = () => <Slider variant="track" size="sm" aria-label="Label" defaultValue={50} readout={percent} />;
export const GallerySliderTrackLg = () => <Slider variant="track" size="lg" aria-label="Label" defaultValue={50} readout={percent} />;
export const GallerySliderBarSm = () => <Slider variant="bar" size="sm" aria-label="Label" defaultValue={50} readout={percent} />;
export const GallerySliderBarLg = () => <Slider variant="bar" size="lg" aria-label="Label" defaultValue={50} readout={percent} />;
export const GallerySliderRangeSm = () => <SliderRange size="sm" defaultValue={[42, 75]} minLabel="Label start" maxLabel="Label end" style={frame} />;
export const GallerySliderRangeLg = () => <SliderRange size="lg" defaultValue={[42, 75]} minLabel="Label start" maxLabel="Label end" style={frame} />;
export const GallerySliderRangeDisabled = () => <SliderRange disabled defaultValue={[42, 75]} minLabel="Label start" maxLabel="Label end" style={frame} />;

/* Choice cards at lg: the box and the row for touch. */
export const GalleryCheckboxCardLg = () => (
  <CheckboxGroup label="Label" style={{ inlineSize: "320px" }}>
    <Checkbox size="lg" variant="surface" label="Item one" caption="Description" defaultChecked />
    <Checkbox size="lg" variant="surface" label="Item two" caption="Description" />
  </CheckboxGroup>
);
export const GalleryCheckboxSoftLg = () => (
  <CheckboxGroup label="Label" style={{ inlineSize: "360px" }}>
    <Checkbox size="lg" variant="soft" layout="list" label="Item one" meta="Value" defaultChecked />
    <Checkbox size="lg" variant="soft" layout="list" label="Item two" meta="Value" />
  </CheckboxGroup>
);
export const GalleryRadioCardLg = () => (
  <RadioGroup label="Label" name="gallery-radio-card-lg" defaultValue="one" style={{ inlineSize: "320px" }}>
    <Radio size="lg" variant="surface" value="one" label="Option one" caption="Description" />
    <Radio size="lg" variant="surface" value="two" label="Option two" caption="Description" />
  </RadioGroup>
);
export const GalleryRadioSoftLg = () => (
  <RadioGroup label="Label" name="gallery-radio-soft-lg" defaultValue="one" style={{ inlineSize: "360px" }}>
    <Radio size="lg" variant="soft" layout="list" value="one" label="Option one" meta="Value" />
    <Radio size="lg" variant="soft" layout="list" value="two" label="Option two" meta="Value" />
  </RadioGroup>
);

/* One Field, two widths: beside its label where the control fits, under it where it doesn't. */
const AutoField = ({ width }: { width: number }) => (
  <div style={{ inlineSize: width, maxInlineSize: "100%" }}><Field orientation="auto" label="Label" description="Description"><Input placeholder="Placeholder" /></Field></div>
);
export const GalleryFieldAuto = () => <AutoField width={320} />;
export const GalleryFieldAutoNarrow = () => <AutoField width={160} />;
export const GalleryFieldInline = () => <Field inline label="Label" description="Description"><Input placeholder="Placeholder" /></Field>;

export const SwitchInvalid = () => <Switch label="Label" aria-invalid />;
export const GalleryTextareaResizeBoth = () => <Textarea aria-label="Label" placeholder="Placeholder" rows={3} resize="both" />;
export const GalleryTextareaResizeHorizontal = () => <Textarea aria-label="Label" placeholder="Placeholder" rows={3} resize="horizontal" />;
/* The caret goes in on focus: Tab or a click opens the field. */
export const GalleryEditableTextFocus = () => <EditableText label="Label" activation="focus" defaultValue="Title" />;

/* Where the locale writes the period first, it comes first. */
export const GalleryTimeFieldLocale = () => <TimeField aria-label="Time" locale="ko" hourCycle={12} defaultValue="09:30" />;
export const GalleryOTPFieldReadOnly = () => <OTPField aria-label="Verification code" defaultValue="482915" readOnly />;

const options: ComboboxOption[] = ["Option one", "Option two", "Option three"].map(label => ({ value: label, label }));
export const GalleryComboboxMd = () => <div style={frame}><Combobox fullWidth size="md" aria-label="Label" items={options} defaultValue="Option one" /></div>;
export const GalleryComboboxSuccess = () => <div style={frame}><Combobox fullWidth validationStatus="success" aria-label="Label" items={options} defaultValue="Option one" /></div>;
export const GalleryComboboxWarning = () => <div style={frame}><Combobox fullWidth validationStatus="warning" aria-label="Label" items={options} defaultValue="Option one" /></div>;
export const GalleryComboboxReadOnly = () => <div style={frame}><Combobox fullWidth readOnly aria-label="Label" items={options} defaultValue="Option one" /></div>;

const tags: TagOption[] = [{ value: "one", label: "Tag one", tone: "caution" }, { value: "two", label: "Tag two", tone: "success" }];
export const GalleryTagPickerReadOnly = () => <div style={frame}><TagPicker fullWidth readOnly aria-label="Label" items={tags} defaultValue={["one", "two"]} /></div>;

const dates = { today: "2026-10-10", defaultValue: { start: "2026-10-04", end: "2026-10-10" } };
export const GalleryDateRangePickerSoft = () => <div style={frame}><DateRangePicker fullWidth variant="soft" aria-label="Dates" icon={<CalendarIcon />} {...dates} /></div>;
export const GalleryDateRangePickerInvalid = () => <div style={frame}><DateRangePicker fullWidth invalid aria-label="Dates" icon={<CalendarIcon />} {...dates} /></div>;
export const GalleryDateRangePickerSm = () => <div style={frame}><DateRangePicker fullWidth size="sm" aria-label="Dates" icon={<CalendarIcon />} {...dates} /></div>;
export const GalleryDateRangePickerLg = () => <div style={frame}><DateRangePicker fullWidth size="lg" aria-label="Dates" icon={<CalendarIcon />} {...dates} /></div>;

export const GalleryListBoxIcons = () => (
  <ListBox aria-label="Label" defaultValue="one" style={frame}>
    <ListBoxItem value="one" icon={<StarIcon />}>Option one</ListBoxItem>
    <ListBoxItem value="two" icon={<ClockIcon />}>Option two</ListBoxItem>
    <ListBoxItem value="three" icon={<CalendarIcon />}>Option three</ListBoxItem>
  </ListBox>
);

const colors = [{ value: "#EB4645", label: "Red" }, { value: "#EA7401", label: "Orange" }, { value: "#1FA463", label: "Green" }, { value: "#006DF5", label: "Blue" }];
export const GalleryColorSwatchPickerDisabled = () => <ColorSwatchPicker label="Label" items={colors} defaultValue="#006DF5" columns={4} disabled />;
/* Edited away from the color it opened with, so the preview's two halves differ and the original can be restored. */
export const GalleryColorPickerPreviewChanged = () => {
  const [color, setColor] = useState("#EA7401");
  useEffect(() => setColor("#006DF5"), []);
  return <ColorPicker label="Fill" value={color} onValueChange={setColor} preview />;
};
