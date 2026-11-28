'use client'

import { useState } from 'react'

export const ExamCalculator = ({ onClose }: { onClose: () => void }) => {
  const [current, setCurrent] = useState('0'); // Bottom field (current number)
  const [expression, setExpression] = useState(''); // Top field (logic history)
  const [isResult, setIsResult] = useState(false); // Flag to check if current display is a result
  const [memory, setMemory] = useState<number>(0);

  // --- LOGIC HANDLERS ---

  const handleDigit = (digit: string) => {
    if (isResult) {
      setCurrent(digit);
      setExpression('');
      setIsResult(false);
    } else {
      setCurrent(current === '0' ? digit : current + digit);
    }
  };

  const handleOperator = (op: string) => {
    setIsResult(false);
    // If expression ends with an operator and we haven't typed a new number, replace operator
    // Otherwise, append current number and operator to expression
    if (expression.endsWith(' ') && current === '0') {
        // Edge case: changing operator
        setExpression(expression.slice(0, -3) + ` ${op} `);
    } else {
        setExpression(expression + `${current} ${op} `);
    }
    setCurrent('0');
  };

  const handleEqual = () => {
    try {
      // Create the full formula string (e.g., "87 + 3")
      const finalExpression = expression + current;
      
      // Calculate safely
      // Note: We use Function() instead of eval() for slightly better security, 
      // though input is restricted to buttons anyway.
      // eslint-disable-next-line no-new-func
      const result = new Function('return ' + finalExpression)();
      
      // Update UI
      setExpression(finalExpression); // Top shows "87 + 3"
      setCurrent(String(result));     // Bottom shows "90"
      setIsResult(true);
      setExpression(''); // Reset expression for next calculation flow if user continues typing
    } catch (error) {
      setCurrent('Error');
    }
  };

  const handleClear = () => {
    setCurrent('0');
    setExpression('');
    setIsResult(false);
  };

  const handleBackspace = () => {
    if (isResult) {
        handleClear();
    } else {
        setCurrent(current.length > 1 ? current.slice(0, -1) : '0');
    }
  };

  const handleDecimal = () => {
    if (isResult) {
      setCurrent('0.');
      setIsResult(false);
      setExpression('');
    } else if (!current.includes('.')) {
      setCurrent(current + '.');
    }
  };

  const handleSign = () => {
    setCurrent(String(parseFloat(current) * -1));
  };

  const handleSqrt = () => {
    const val = parseFloat(current);
    if (val >= 0) setCurrent(String(Math.sqrt(val)));
  };

  // Memory Functions
  const handleMemory = (action: string) => {
    const val = parseFloat(current);
    switch (action) {
      case 'MC': setMemory(0); break;
      case 'MR': setCurrent(String(memory)); setIsResult(true); break;
      case 'MS': setMemory(val); setIsResult(true); break;
      case 'M+': setMemory(memory + val); setIsResult(true); break;
      case 'M-': setMemory(memory - val); setIsResult(true); break;
    }
  };

  const display = { '/': '\u00f7', '*': '\u00d7', '-': '\u2212', '+': '+' } as Record<string, string>
  const pretty = (text: string) => text.replace(/[/*\-+]/g, (op) => display[op] ?? op)
  const keys: [string, () => void, string?][] = [
    ['MC', () => handleMemory('MC'), 'mem'], ['MR', () => handleMemory('MR'), 'mem'], ['MS', () => handleMemory('MS'), 'mem'], ['M+', () => handleMemory('M+'), 'mem'],
    ['C', handleClear, 'fn'], ['Back', handleBackspace, 'fn'], ['\u00b1', handleSign, 'fn'], ['\u221a', handleSqrt, 'fn'],
    ['7', () => handleDigit('7')], ['8', () => handleDigit('8')], ['9', () => handleDigit('9')], ['\u00f7', () => handleOperator('/'), 'op'],
    ['4', () => handleDigit('4')], ['5', () => handleDigit('5')], ['6', () => handleDigit('6')], ['\u00d7', () => handleOperator('*'), 'op'],
    ['1', () => handleDigit('1')], ['2', () => handleDigit('2')], ['3', () => handleDigit('3')], ['\u2212', () => handleOperator('-'), 'op'],
    ['0', () => handleDigit('0')], ['.', handleDecimal], ['=', handleEqual, 'eq'], ['+', () => handleOperator('+'), 'op'],
  ]
  const tone: Record<string, string> = {
    mem: 'bg-surface-2 text-ink-2 text-xs',
    fn: 'bg-surface-2 text-ink',
    op: 'bg-brand-soft text-brand-strong',
    eq: 'bg-brand text-brand-ink',
  }

  return (
    <section aria-label="Calculator" className="fixed bottom-24 right-4 z-[120] w-72 rounded-lg border border-line bg-surface shadow-xl">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <h2 className="text-sm font-semibold">Calculator</h2>
        <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">Close</button>
      </div>
      <div className="p-3">
        <output className="block rounded-md border border-line bg-paper px-3 py-2 text-right tabular-nums">
          <span className="block h-4 truncate text-xs text-ink-3">{pretty(expression)}{memory !== 0 ? `  M=${memory}` : ''}</span>
          <span className="block truncate text-2xl font-semibold">{current}</span>
        </output>
        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {keys.map(([label, onClick, kind]) => (
            <button key={label} type="button" onClick={onClick} className={`h-10 rounded-md text-sm font-semibold hover:opacity-80 ${tone[kind ?? ''] ?? 'border border-line bg-surface text-ink'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
