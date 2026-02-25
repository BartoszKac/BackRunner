import Editor from '@monaco-editor/react';

const editorOptions = {
  fontSize: 14,
  minimap: { enabled: false },
  automaticLayout: true,
  tabSize: 4,
  scrollBeyondLastLine: false,
  formatOnPaste: true,
  formatOnType: true,
  suggestOnTriggerCharacters: true,
  acceptSuggestionOnEnter: "on",
  snippetSuggestions: "top",
  wordBasedSuggestions: true,
  quickSuggestions: { other: true, comments: true, strings: true },
  parameterHints: { enabled: true }
};

export const CodeEditor = ({ fileName, setFileName, javaCode, setJavaCode, onSave, onNewFile, isSending }) => {
  return (
    <div style={{ flex: 1.5, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <h3 style={{ color: '#646cff', margin: 0 }}>Inteligentny Edytor Javy</h3>
        <button onClick={onNewFile} style={{ background: '#444', border: 'none', color: '#fff', padding: '5px 15px', cursor: 'pointer', borderRadius: '4px' }}>
          + Nowy plik
        </button>
      </div>
      
      <input 
        value={fileName} 
        onChange={e => setFileName(e.target.value)} 
        placeholder="Nazwa klasy (np. Silnik)"
        style={{ width: '100%', marginBottom: '10px', padding: '12px', background: '#1e1e1e', border: '1px solid #333', color: '#fff', borderRadius: '4px', boxSizing: 'border-box' }} 
      />
      
      <div style={{ border: '1px solid #333', borderRadius: '4px', overflow: 'hidden', flexGrow: 1 }}>
        <Editor
          height="60vh"
          defaultLanguage="java"
          theme="vs-dark"
          value={javaCode}
          onChange={(val) => setJavaCode(val || '')}
          options={editorOptions}
        />
      </div>

      <button onClick={onSave} disabled={isSending} style={{ width: '100%', padding: '15px', marginTop: '10px', background: '#646cff', border: 'none', color: '#fff', cursor: 'pointer', fontWeight: 'bold', borderRadius: '4px' }}>
        {isSending ? 'Trwa zapisywanie...' : 'Zapisz plik (Kompiluj projekt)'}
      </button>
    </div>
  );
};