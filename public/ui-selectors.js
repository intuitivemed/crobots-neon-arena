// Presentation helper: derive dropdown choices from catalog data, never bot behavior.
export function populateOptions(select,entries){
 const previous=select.value;
 select.replaceChildren();
 for(const [value,label] of entries){const option=document.createElement('option');option.value=value;option.textContent=label;select.append(option)}
 select.value=entries.some(([value])=>value===previous)?previous:entries[0]?.[0]??'';
}
