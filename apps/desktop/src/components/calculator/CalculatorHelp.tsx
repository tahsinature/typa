import { useMemo, type ReactNode } from "react";
import type { editor } from "monaco-editor";
import { appendCalculatorExample, calculatorHelp, TypaEngine } from "@typa/engine";
import { useEngineStore } from "@/stores/engineStore";
import { HelpWorkspace } from "../help/HelpWorkspace";

interface Props {
  editor: editor.IStandaloneCodeEditor | null;
  showSheet: () => void;
  children: ReactNode;
}

function highlight(example: string) {
  return example.split(/(\$[a-z]+|@\d+|\bline\d+|\b[a-z]+\d*(?=\()|\b\d+(?:\.\d+)?)/gi).map((part, i) => {
    if (i % 2 === 0) return part;
    const color = /^\d/.test(part) ? "text-[#fab387] [[data-theme=light]_&]:text-[#b64a04]" : "text-accent";
    return <span key={i} className={color}>{part}</span>;
  });
}

export function CalculatorHelp({ editor, showSheet, children }: Props) {
  const rates = useEngineStore((s) => s.snapshot?.rates);
  // Evaluating help must never replace the sheet's variables or selection totals.
  const preview = useMemo(() => {
    const engine = new TypaEngine();
    if (rates) engine.setCurrencyRates(rates);
    return (example: string) => {
      const lines = engine.evaluateDocument(example);
      return lines[lines.length - 1].result;
    };
  }, [rates]);

  function insert(example: string) {
    const model = editor?.getModel();
    if (!editor || !model) return;
    const range = model.getFullModelRange().collapseToEnd();
    const text = appendCalculatorExample(model.getValue(), example);
    editor.pushUndoStop();
    editor.executeEdits("calculator-help", [{ range, text }]);
    editor.pushUndoStop();
    showSheet();
    requestAnimationFrame(() => {
      if (model.isDisposed()) return;
      const end = model.getFullModelRange().getEndPosition();
      editor.setPosition(end);
      editor.revealPositionInCenterIfOutsideViewport(end);
      editor.focus();
    });
  }

  return (
    <HelpWorkspace name="Calculator" sections={calculatorHelp} highlight={highlight} preview={preview} onTry={editor ? insert : undefined}>
      {children}
    </HelpWorkspace>
  );
}
