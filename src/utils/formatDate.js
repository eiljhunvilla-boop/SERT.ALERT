js
export function formatTimestamp(ts) {
if (!ts) return ''
try {
const d = ts.toDate ? ts.toDate() : new Date(ts)
return d.toLocaleString()
} catch (e) {
return String(ts)
}
}