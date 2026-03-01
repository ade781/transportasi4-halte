import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, ChevronUp } from 'lucide-react'

/* ═══════════════════════════════════════════════════════════════════
   SHARED UI PRIMITIVES for the About (Tentang) section.
   All 11 step pages import these rather than re-defining them.
   ═══════════════════════════════════════════════════════════════════ */

/* ─── inline code ─── */
export const Code = ({ children }) => (
    <code className="px-1.5 py-0.5 rounded text-[12px] font-mono"
        style={{ background: 'rgba(59,130,246,0.1)', color: '#7cb9ff', border: '1px solid rgba(59,130,246,0.2)' }}>
        {children}
    </code>
)

/* ─── formula block ─── */
export const Formula = ({ children, caption }) => (
    <div className="my-3">
        <div className="block px-4 py-3 rounded-lg font-mono text-[13px] leading-relaxed overflow-x-auto whitespace-pre"
            style={{ background: 'var(--bg-base)', border: '1px solid var(--border)', color: '#e6edf3' }}>
            {children}
        </div>
        {caption && <div className="text-[11px] mt-1.5 ml-1 italic" style={{ color: 'var(--text-muted)' }}>{caption}</div>}
    </div>
)

/* ─── tag / badge ─── */
export const Tag = ({ children, color = '#3b82f6' }) => (
    <span className="inline-block text-[10px] font-semibold px-2 py-0.5 rounded mr-1 mb-0.5"
        style={{ background: `${color}18`, color, border: `1px solid ${color}30` }}>
        {children}
    </span>
)

/* ─── callout notes ─── */
export const Note = ({ type = 'info', children }) => {
    const cfg = {
        info: { bg: 'rgba(59,130,246,0.07)', border: '#3b82f6', icon: 'ℹ', color: '#7cb9ff' },
        warn: { bg: 'rgba(245,158,11,0.07)', border: '#f59e0b', icon: '⚠', color: '#fbbf24' },
        tip: { bg: 'rgba(16,185,129,0.07)', border: '#10b981', icon: '✓', color: '#34d399' },
    }[type]
    return (
        <div className="rounded-lg px-4 py-3 flex gap-3 text-[12px] leading-relaxed mt-2"
            style={{ background: cfg.bg, border: `1px solid ${cfg.border}30` }}>
            <span className="shrink-0 font-bold text-[14px]" style={{ color: cfg.color }}>{cfg.icon}</span>
            <span style={{ color: cfg.color }}>{children}</span>
        </div>
    )
}

/* ─── data table ─── */
export const DataTable = ({ headers, rows, highlight }) => (
    <div className="overflow-x-auto rounded-lg mt-2" style={{ border: '1px solid var(--border)' }}>
        <table className="w-full text-[12px]" style={{ borderCollapse: 'collapse' }}>
            <thead>
                <tr style={{ background: 'var(--bg-base)' }}>
                    {headers.map(h => (
                        <th key={h} className="text-left px-3 py-2 font-semibold"
                            style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {rows.map((row, i) => (
                    <tr key={i} style={{
                        background: highlight === i ? 'rgba(59,130,246,0.07)' : i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                        borderBottom: '1px solid var(--border)',
                    }}>
                        {row.map((cell, j) => (
                            <td key={j} className="px-3 py-2"
                                style={{ color: highlight === i ? '#7cb9ff' : 'var(--text-primary)', fontWeight: highlight === i && j === 0 ? 600 : 400 }}>
                                {cell}
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
)

/* ─── section headings ─── */
export const H3 = ({ children }) => (
    <h3 className="text-[13px] font-bold mt-6 mb-2 flex items-center gap-2"
        style={{ color: 'var(--text-primary)' }}>
        <span className="w-1 h-4 rounded-full inline-block" style={{ background: '#3b82f6' }} />
        {children}
    </h3>
)

export const H4 = ({ children }) => (
    <h4 className="text-[12px] font-bold mt-4 mb-1.5" style={{ color: '#7cb9ff' }}>{children}</h4>
)

export const P = ({ children }) => <p className="leading-relaxed mt-1.5 text-[13px]" style={{ color: 'var(--text-muted)' }}>{children}</p>

/* ─── metric card ─── */
export const MetricCard = ({ label, value, sub, color = '#3b82f6' }) => (
    <div className="rounded-lg p-3 text-center" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
        <div className="text-[10px] mb-1" style={{ color: 'var(--text-muted)' }}>{label}</div>
        <div className="text-lg font-bold font-mono" style={{ color }}>{value}</div>
        {sub && <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>{sub}</div>}
    </div>
)

/* ─── numbered step ─── */
export const Step = ({ n, title, children, color = '#3b82f6' }) => (
    <div className="flex gap-4 mt-4">
        <div className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold mt-0.5"
            style={{ background: `${color}20`, border: `1px solid ${color}50`, color }}>{n}</div>
        <div className="flex-1">
            <div className="text-sm font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{title}</div>
            <div className="text-[13px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>{children}</div>
        </div>
    </div>
)

/* ─── collapsible panel ─── */
export function CollapsiblePanel({ title, icon: Icon, iconColor = '#3b82f6', defaultOpen = false, children }) {
    const [open, setOpen] = useState(defaultOpen)
    return (
        <div className="rounded-xl overflow-hidden"
            style={{ border: '1px solid var(--border)', background: 'var(--bg-panel)' }}>
            <button
                className="w-full flex items-center justify-between px-5 py-3 text-left transition-colors hover:bg-white/[0.03]"
                onClick={() => setOpen(o => !o)}>
                <div className="flex items-center gap-3">
                    {Icon && <Icon size={16} style={{ color: iconColor }} />}
                    <span className="font-semibold text-[13px]" style={{ color: 'var(--text-primary)' }}>{title}</span>
                </div>
                {open ? <ChevronUp size={14} style={{ color: 'var(--text-muted)' }} />
                    : <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} />}
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className="overflow-hidden">
                        <div className="px-5 pb-5 space-y-1 text-[13px] leading-relaxed"
                            style={{ color: 'var(--text-muted)', borderTop: '1px solid var(--border)' }}>
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

/* ─── page wrapper (shared by all step pages) ─── */
export const PageWrapper = ({ children }) => (
    <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="space-y-4">
        {children}
    </motion.div>
)

/* ─── panel (card like) ─── */
export const Panel = ({ children, className = '' }) => (
    <div className={`rounded-xl p-5 ${className}`}
        style={{ background: 'var(--bg-panel)', border: '1px solid var(--border)' }}>
        {children}
    </div>
)

/* ─── colored header bar for a card ─── */
export const CardHeader = ({ icon: Icon, iconColor = '#3b82f6', title, subtitle }) => (
    <div className="flex items-start gap-3 mb-4">
        {Icon && <Icon size={20} style={{ color: iconColor, marginTop: 2, flexShrink: 0 }} />}
        <div>
            {subtitle && (
                <div className="text-[10px] font-semibold tracking-widest mb-1" style={{ color: 'var(--text-muted)' }}>
                    {subtitle}
                </div>
            )}
            <h2 className="text-base font-bold leading-snug" style={{ color: 'var(--text-primary)' }}>{title}</h2>
        </div>
    </div>
)

/* ═══════════════════════════════════════════════════════════════════
   INTERACTIVE ANIMATION COMPONENTS
   ═══════════════════════════════════════════════════════════════════ */

/* ─── Static flow chart (pipeline / process) ─── */
export function AnimatedFlowChart({ steps }) {
    const [expandedIdx, setExpandedIdx] = useState(null)

    return (
        <div className="mt-3">
            <div className="space-y-1">
                {steps.map((step, i) => (
                    <div key={i}>
                        <div
                            className="flex gap-3 rounded-lg p-3 cursor-pointer transition-colors hover:bg-white/[0.03]"
                            style={{
                                background: expandedIdx === i ? `${step.color || '#3b82f6'}12` : 'var(--bg-base)',
                                border: `1px solid ${expandedIdx === i ? (step.color || '#3b82f6') + '50' : 'var(--border)'}`,
                            }}
                            onClick={() => setExpandedIdx(expandedIdx === i ? null : i)}>
                            <div className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5"
                                style={{
                                    background: `${step.color || '#3b82f6'}25`,
                                    border: `1.5px solid ${step.color || '#3b82f6'}`,
                                    color: step.color || '#3b82f6',
                                }}>{i + 1}</div>
                            <div className="flex-1 min-w-0">
                                <div className="text-[12px] font-semibold" style={{ color: 'var(--text-primary)' }}>{step.title}</div>
                                <AnimatePresence>
                                    {expandedIdx === i && step.desc && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.25 }}
                                            className="text-[12px] mt-1 overflow-hidden" style={{ color: 'var(--text-muted)' }}>
                                            {step.desc}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                        {i < steps.length - 1 && (
                            <div className="flex items-center ml-5 py-0.5">
                                <div className="w-0.5 h-3 rounded-full" style={{ background: step.color || '#3b82f6' }} />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}

/* ─── Step-by-step calculation (static, all steps visible) ─── */
export function StepByStepCalc({ title, steps, color = '#3b82f6' }) {
    return (
        <div className="rounded-xl overflow-hidden mt-3" style={{ border: '1px solid var(--border)', background: 'var(--bg-panel)' }}>
            <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border)', background: `${color}08` }}>
                <span className="text-[12px] font-bold" style={{ color }}>{title}</span>
            </div>
            <div className="px-4 py-3 space-y-2">
                {steps.map((step, i) => (
                    <div key={i} className="flex gap-3 rounded-lg p-3"
                        style={{ background: 'transparent', border: '1px solid var(--border)' }}>
                        <div className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold mt-0.5"
                            style={{ background: `${color}25`, border: `1px solid ${color}`, color }}>
                            {i + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="text-[12px] font-semibold" style={{ color: 'var(--text-primary)' }}>{step.label}</div>
                            {step.formula && (
                                <div className="font-mono text-[12px] mt-1 px-3 py-2 rounded"
                                    style={{ background: 'var(--bg-base)', color: '#e6edf3', border: '1px solid var(--border)' }}>
                                    {step.formula}
                                </div>
                            )}
                            {step.detail && <div className="text-[11px] mt-1" style={{ color: 'var(--text-muted)' }}>{step.detail}</div>}
                            {step.result && (
                                <div className="text-[12px] font-bold font-mono mt-1" style={{ color }}>
                                    → {step.result}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

/* ─── Static data table (all rows visible) ─── */
export function AnimatedTable({ headers, rows, color = '#3b82f6', highlightRow }) {
    return (
        <div className="mt-3">
            <div className="overflow-x-auto rounded-lg" style={{ border: '1px solid var(--border)' }}>
                <table className="w-full text-[12px]" style={{ borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'var(--bg-base)' }}>
                            {headers.map(h => (
                                <th key={h} className="text-left px-3 py-2 font-semibold"
                                    style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, i) => (
                            <tr key={i}
                                style={{
                                    borderBottom: '1px solid var(--border)',
                                    background: highlightRow === i ? `${color}12` : i % 2 === 1 ? 'rgba(255,255,255,0.01)' : 'transparent',
                                }}>
                                {row.map((cell, j) => (
                                    <td key={j} className="px-3 py-2"
                                        style={{ color: highlightRow === i ? color : 'var(--text-primary)', fontWeight: highlightRow === i ? 600 : 400 }}>{cell}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

/* ─── Highlight box ─── */
export const HighlightBox = ({ color = '#3b82f6', icon, title, children }) => (
    <div className="rounded-lg p-4 mt-3" style={{ background: `${color}08`, border: `1px solid ${color}30` }}>
        <div className="flex items-center gap-2 mb-2">
            {icon && <span className="text-base">{icon}</span>}
            <span className="text-[12px] font-bold" style={{ color }}>{title}</span>
        </div>
        <div className="text-[12px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>{children}</div>
    </div>
)

/* ─── Two-column comparison ─── */
export const CompareColumns = ({ left, right }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
        <div className="rounded-lg p-4" style={{ background: `${left.color || '#ef4444'}08`, border: `1px solid ${left.color || '#ef4444'}30` }}>
            <div className="text-xs font-bold mb-2" style={{ color: left.color || '#ef4444' }}>{left.title}</div>
            {left.content}
        </div>
        <div className="rounded-lg p-4" style={{ background: `${right.color || '#10b981'}08`, border: `1px solid ${right.color || '#10b981'}30` }}>
            <div className="text-xs font-bold mb-2" style={{ color: right.color || '#10b981' }}>{right.title}</div>
            {right.content}
        </div>
    </div>
)

/* ─── Animated progress indicator ─── */
export function AnimatedProgress({ label, value, max = 1, color = '#3b82f6', delay = 0 }) {
    return (
        <div className="mt-2">
            <div className="flex justify-between text-[11px] mb-1">
                <span style={{ color: 'var(--text-muted)' }}>{label}</span>
                <span className="font-mono font-bold" style={{ color }}>{typeof value === 'number' ? value.toFixed(4) : value}</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-base)', border: '1px solid var(--border)' }}>
                <motion.div
                    className="h-full rounded-full"
                    style={{ background: color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${(typeof value === 'number' ? value / max : 0) * 100}%` }}
                    transition={{ duration: 0.8, delay, ease: 'easeOut' }}
                />
            </div>
        </div>
    )
}
