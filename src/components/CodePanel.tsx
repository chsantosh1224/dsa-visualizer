import { Highlight, themes } from 'prism-react-renderer'
import { useDarkMode } from '../lib/useDarkMode'

type Props = { code: string; line: number }

export default function CodePanel({ code, line }: Props) {
  const dark = useDarkMode()
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="border-b border-slate-200 px-4 py-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:border-slate-800 dark:text-slate-400">
        Python
      </div>
      <Highlight code={code} language="python" theme={dark ? themes.vsDark : themes.github}>
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre className="overflow-x-auto py-2 font-mono text-sm leading-6">
            {tokens.map((tokenLine, i) => {
              const current = i + 1 === line
              const { className, style, ...rest } = getLineProps({ line: tokenLine })
              return (
                <div
                  key={i}
                  {...rest}
                  data-current={current || undefined}
                  className={`${className} flex border-l-4 pr-4 transition-colors ${
                    current
                      ? 'border-amber-500 bg-amber-100 dark:bg-amber-500/20'
                      : 'border-transparent'
                  }`}
                  style={{ ...style, backgroundColor: undefined }}
                >
                  <span className="w-8 shrink-0 pr-3 text-right text-slate-400 select-none">{i + 1}</span>
                  <span>
                    {tokenLine.map((token, key) => (
                      <span key={key} {...getTokenProps({ token })} />
                    ))}
                  </span>
                </div>
              )
            })}
          </pre>
        )}
      </Highlight>
    </div>
  )
}
