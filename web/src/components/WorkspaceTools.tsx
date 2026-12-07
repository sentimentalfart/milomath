import { useRef, useState } from 'react';
import {
  Ban,
  Calculator,
  Eraser,
  ExternalLink,
  PenTool,
  Save,
  Trash2,
  ArrowDownToLine,
} from 'lucide-react';
import { evaluateExpression } from '../engine/calculator';
import type { SavedDrawing } from '../types/models';

interface WorkspaceToolsProps {
  questionPrompt: string;
  lessonTitle: string;
  allowCalculator: boolean;
  ixlUrl?: string | null;
  ixlSkillName?: string | null;
  onSaveDrawing: (drawing: SavedDrawing) => void;
}

const PEN_COLORS = ['#38BDF8', '#34D399', '#FBBF24', '#F472B6', '#FFFFFF'];

export function WorkspaceTools({
  questionPrompt,
  lessonTitle,
  allowCalculator,
  ixlUrl,
  ixlSkillName,
  onSaveDrawing,
}: WorkspaceToolsProps) {
  const [activePanel, setActivePanel] = useState<'none' | 'calc' | 'pad'>('none');
  const [calcInput, setCalcInput] = useState('');
  const [lastAns, setLastAns] = useState(0);
  const [calcOutput, setCalcOutput] = useState<{ text: string; frac: string | null; err: boolean }>(
    {
      text: '0',
      frac: null,
      err: false,
    }
  );

  // Scratchpad state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [penColor, setPenColor] = useState(PEN_COLORS[0]);
  const [isEraser, setIsEraser] = useState(false);
  const [stampedNotes, setStampedNotes] = useState<string[]>([]);
  const [savedForPrompt, setSavedForPrompt] = useState<string | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);

  const effectivePanel = !allowCalculator && activePanel === 'calc' ? 'none' : activePanel;
  const savedNotice = savedForPrompt === questionPrompt ? 'Saved to your Practice Gallery!' : null;

  const handleEvaluate = () => {
    const res = evaluateExpression(calcInput, lastAns);
    if (!res.isError) {
      setLastAns(res.decimal);
      setCalcOutput({ text: res.formattedDecimal, frac: res.exactFraction, err: false });
    } else {
      setCalcOutput({ text: res.errorMessage || 'Error', frac: null, err: true });
    }
  };

  const handleStampToScratchpad = () => {
    if (calcOutput.err) return;
    const note = `${calcInput || 'Ans'} = ${calcOutput.text}${calcOutput.frac ? ` (${calcOutput.frac})` : ''}`;
    setStampedNotes((prev) => [...prev, note]);
    setActivePanel('pad');
  };

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current = true;
    lastPtRef.current = getCanvasCoords(e);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current || !lastPtRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const next = getCanvasCoords(e);
    ctx.beginPath();
    ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
    ctx.lineTo(next.x, next.y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = isEraser ? 16 : 3.5;
    ctx.strokeStyle = isEraser ? '#0B1324' : penColor;
    ctx.stroke();
    lastPtRef.current = next;
  };

  const onPointerUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStampedNotes([]);
  };

  const saveCanvasToGallery = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const ectx = exportCanvas.getContext('2d');
    if (ectx) {
      ectx.fillStyle = '#0B1324';
      ectx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
      ectx.drawImage(canvas, 0, 0);
    }
    const dataUrl = exportCanvas.toDataURL('image/png');
    onSaveDrawing({
      id: `draw_${Date.now()}`,
      questionPrompt,
      lessonTitle,
      savedAtMillis: Date.now(),
      dataUrl,
      calcNotes: stampedNotes,
    });
    setSavedForPrompt(questionPrompt);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {allowCalculator ? (
          <button
            type="button"
            onClick={() => setActivePanel(effectivePanel === 'calc' ? 'none' : 'calc')}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
              effectivePanel === 'calc'
                ? 'border-blue-400 bg-blue-500/20 text-blue-400'
                : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] text-[var(--milo-text-secondary)] hover:border-blue-400/60'
            }`}
          >
            <Calculator className="h-3.5 w-3.5" />
            Scientific Calc
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-400">
            <Ban className="h-3.5 w-3.5" />
            No-Calc Skill
          </span>
        )}

        <button
          type="button"
          onClick={() => setActivePanel(effectivePanel === 'pad' ? 'none' : 'pad')}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
            effectivePanel === 'pad'
              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-400'
              : 'border-[var(--milo-border)] bg-[var(--milo-surface-elevated)] text-[var(--milo-text-secondary)] hover:border-emerald-400/60'
          }`}
        >
          <PenTool className="h-3.5 w-3.5" />
          Scratchpad
        </button>

        {ixlUrl && (
          <a
            href={ixlUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={ixlSkillName || 'Practice exact skill on IXL'}
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/50 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500/25"
          >
            IXL Skill
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>

      {effectivePanel === 'calc' && allowCalculator && (
        <div className="milo-card rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold tracking-wider text-blue-400 uppercase">
              Scientific Calculator (Degrees)
            </span>
            <div className="text-right">
              <div
                className={`font-mono-math text-lg font-extrabold ${
                  calcOutput.err ? 'text-rose-400' : 'text-emerald-300'
                }`}
              >
                {calcOutput.text}
              </div>
              {calcOutput.frac && (
                <div className="font-mono-math text-xs text-slate-400">
                  Exact: {calcOutput.frac}
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={calcInput}
              onChange={(e) => setCalcInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleEvaluate();
              }}
              placeholder="e.g. 2(3+4) + sqrt(81) - 3/4"
              className="font-mono-math flex-1 rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleEvaluate}
              className="milo-tactile-btn rounded-xl bg-blue-600 px-4 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#1d4ed8] hover:bg-blue-500"
            >
              = Solve
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {[
              '7',
              '8',
              '9',
              '/',
              '4',
              '5',
              '6',
              '*',
              '1',
              '2',
              '3',
              '-',
              '0',
              '.',
              '(',
              ')',
              '+',
              '^',
              'sqrt(',
              'sin(',
              'cos(',
              'pi',
              'ans',
            ].map((tok) => (
              <button
                key={tok}
                type="button"
                onClick={() => setCalcInput((p) => p + tok)}
                className="font-mono-math rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-200 hover:border-blue-400/50 hover:bg-slate-700"
              >
                {tok}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setCalcInput('');
                setCalcOutput({ text: '0', frac: null, err: false });
              }}
              className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-xs font-bold text-rose-300"
            >
              AC
            </button>
            <button
              type="button"
              onClick={handleStampToScratchpad}
              className="ml-auto inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-300"
            >
              <ArrowDownToLine className="h-3.5 w-3.5" />
              Send to Scratchpad
            </button>
          </div>
        </div>
      )}

      {effectivePanel === 'pad' && (
        <div className="milo-card rounded-2xl p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {PEN_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setPenColor(c);
                    setIsEraser(false);
                  }}
                  style={{ backgroundColor: c }}
                  className={`h-6 w-6 rounded-full border-2 ${
                    !isEraser && penColor === c ? 'border-white scale-110' : 'border-slate-600'
                  }`}
                  aria-label={`Color ${c}`}
                />
              ))}
              <button
                type="button"
                onClick={() => setIsEraser((e) => !e)}
                className={`ml-1 inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-bold ${
                  isEraser
                    ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                    : 'border-slate-700 bg-slate-800 text-slate-300'
                }`}
              >
                <Eraser className="h-3.5 w-3.5" />
                Eraser
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={saveCanvasToGallery}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-300 hover:bg-emerald-500/25"
              >
                <Save className="h-3.5 w-3.5" />
                Save
              </button>
              <button
                type="button"
                onClick={clearCanvas}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-300 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Wipe
              </button>
            </div>
          </div>

          {stampedNotes.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1.5">
              {stampedNotes.map((n, i) => (
                <span
                  key={i}
                  className="font-mono-math rounded-md border border-blue-500/40 bg-blue-500/15 px-2 py-0.5 text-xs text-blue-200"
                >
                  {n}
                </span>
              ))}
            </div>
          )}

          <canvas
            ref={canvasRef}
            width={680}
            height={260}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="w-full touch-none rounded-xl border border-slate-700 bg-[#0B1324] cursor-crosshair"
          />

          {savedNotice && <p className="mt-2 text-xs font-bold text-emerald-400">{savedNotice}</p>}
        </div>
      )}
    </div>
  );
}
