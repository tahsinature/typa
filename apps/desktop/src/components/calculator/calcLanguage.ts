import type { Monaco } from "@monaco-editor/react";
import type { editor, languages, Position } from "monaco-editor";
import { calculatorLabels, type CalculatorVocabulary, type TypaEngine, type CompletionKind } from "@typa/engine";

export const CALC_LANGUAGE_ID = "typa-calc";

/** Completion sources per editor model, so each sheet suggests its own variables. */
const completionSources = new Map<string, () => TypaEngine>();

export function setCompletionSource(modelUri: string, source: () => TypaEngine) {
  completionSources.set(modelUri, source);
  return () => {
    completionSources.delete(modelUri);
  };
}

let registered = false;

export function registerCalcLanguage(monaco: Monaco, vocabulary: CalculatorVocabulary) {
  if (!registered) {
    registered = true;
    monaco.languages.register({ id: CALC_LANGUAGE_ID });
    monaco.languages.setLanguageConfiguration(CALC_LANGUAGE_ID, {
      comments: { lineComment: "//" },
      brackets: [["(", ")"]],
      autoClosingPairs: [{ open: "(", close: ")" }, { open: '"', close: '"' }],
    });
    monaco.languages.registerCompletionItemProvider(CALC_LANGUAGE_ID, {
      triggerCharacters: ["@", "$"],
      provideCompletionItems: (model: editor.ITextModel, position: Position) => {
        const source = completionSources.get(model.uri.toString());
        if (!source) return { suggestions: [] };
        const engine = source();
        const prefix = model.getLineContent(position.lineNumber).slice(0, position.column - 1);
        const reference = prefix.match(/(?:@[0-9০-৯]*|\$[a-z]*)$/i);
        const sheet = reference?.[0].startsWith("$");
        const items = sheet ? engine.getSheetCompletions(position.lineNumber)
          : reference ? engine.getLineCompletions(position.lineNumber) : engine.getCompletions();
        const word = model.getWordUntilPosition(position);
        const start = reference ? position.column - reference[0].length : word.startColumn;
        const range = new monaco.Range(position.lineNumber, start, position.lineNumber, position.column);
        return {
          suggestions: items.map((item, index) => ({
            sortText: sheet ? String(index) : reference ? item.label.slice(1).padStart(10, "0") : undefined,
            label: { label: item.label, description: item.detail },
            kind: completionKind(monaco, item.kind),
            insertText: item.insertText ?? item.label,
            filterText: item.filterText,
            range,
          })),
        };
      },
    });
  }
  // Re-applied whenever the vocabulary changes (e.g. after currency rates load).
  monaco.languages.setMonarchTokensProvider(CALC_LANGUAGE_ID, calcTokens(vocabulary));
}

function completionKind(monaco: Monaco, kind: CompletionKind): languages.CompletionItemKind {
  const kinds = monaco.languages.CompletionItemKind;
  switch (kind) {
    case "unit":
      return kinds.Unit;
    case "currency":
      return kinds.Value;
    case "function":
      return kinds.Function;
    case "constant":
      return kinds.Constant;
    case "variable":
      return kinds.Variable;
    default:
      return kinds.Keyword;
  }
}

function calcTokens(vocabulary: CalculatorVocabulary): languages.IMonarchLanguage {
  return {
    unicode: true,
    defaultToken: "",
    keywords: vocabulary.keywords,
    functions: vocabulary.functions,
    constants: vocabulary.constants,
    currencies: vocabulary.currencies,
    units: vocabulary.units,
    tokenizer: {
      root: [
        [/#.*$/, "calc.heading"],
        [/\/\/.*$/, "comment"],
        [/"[^"]*"/, "string"],
        [calculatorLabels.colon, "calc.label"],
        [calculatorLabels.equals, "calc.label"],
        [/(?:@|[Ll][Ii][Nn][Ee])[0-9০-৯]+(?![\p{L}\p{M}\p{N}_])/u, "calc.variable"],
        [/[~:]/, "operator"],
        [/[\p{L}_][\p{L}\p{M}\p{N}\p{Join_Control}_]*(?=\s*[+\-*/]?=(?!=))/u, "calc.variable"],
        [/0x[0-9a-fA-F]+|0b[01]+|0o[0-7]+/, "number"],
        [/[0-9০-৯][0-9০-৯,]*(?:\.[0-9০-৯]+)?(?:[eE][+-]?[0-9০-৯]+)?|\.[0-9০-৯]+/, "number"],
        [/\$[a-zA-Z]+/, "calc.variable"],
        [/[$€£¥₹₩₽₺₱฿₫₦₪৳]/, "calc.currency"],
        [
          /[\p{L}_°′″][\p{L}\p{M}\p{N}\p{Join_Control}_°′″]*/u,
          {
            cases: {
              "@keywords": "keyword",
              "@functions": "function",
              "@constants": "constant",
              "@currencies": "calc.currency",
              "@units": "calc.unit",
              "@default": "identifier",
            },
          },
        ],
        [/[+\-*/^%=×÷·−!]/, "operator"],
        [/[()]/, "delimiter.bracket"],
      ],
    },
  };
}
