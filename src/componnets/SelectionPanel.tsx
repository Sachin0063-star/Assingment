import React from 'react'


interface Props {
selectedCount: number
onClearAll: () => void
selectedPreview: { id: number; title: string }[]
onDeselect: (id: number) => void
}


export default function SelectionPanel({ selectedCount, onClearAll, selectedPreview, onDeselect }: Props) {
return (
<div className="panel card">
<h3>Selection</h3>
<p>{selectedCount} item(s) selected</p>
<button onClick={onClearAll} className="p-button p-component">Clear all</button>
<div style={{ marginTop: 8 }}>
{selectedPreview.length === 0 && <small>No preview items saved. Select rows to see them listed.</small>}
<ul>
{selectedPreview.map(s => (
<li key={s.id}>
{s.title} <button onClick={() => onDeselect(s.id)} className="p-link">remove</button>
</li>
))}
</ul>
</div>
</div>
)
}