---
'@ozzyos/css': patch
---

Disabled fields and options dim their description too. The label, input and description of a disabled TextField, TextArea, Select, CheckboxGroup or RadioGroup, and the description of a disabled Checkbox or Switch, now use the disabled text colour. Disable an element only when it's obvious how to enable it, and explain why in the control that enables it or in text outside the element, not in its description: a disabled input can't be focused, so its description isn't announced.
