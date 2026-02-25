import { useState, useEffect } from 'react';
import { useIde } from './hooks/useIde';
import { CodeEditor } from './components/CodeEditor';
import { FileExplorer } from './components/FileExplorer';
import { Terminal } from './components/Terminal';
import './App.css';

function App() {
  const [fileName, setFileName] = useState('Main');
  const [javaCode, setJavaCode] = useState('public class Main {\n    public static void main(String[] args) {\n        System.out.println("No i działa!");\n    }\n}');

  const wsUrl = 'http://localhost:8081/ws-console';
  
  // Wyciągnięcie całej logiki biznesowej z Hooka
  const {
    isSending, isCompiling, serverFiles, compileResult,
    loadFiles, saveFile, compileFile, deleteFile, clearLogs, addLog
  } = useIde(wsUrl);

  // Pobranie plików przy pierwszym renderze
  useEffect(() => {
    loadFiles();
  }, []);

  const handleNewFile = () => {
    setFileName('');
    setJavaCode('public class Nazwa {\n    public static void main(String[] args) {\n        \n    }\n}');
    addLog("> Przygotowano czysty arkusz.");
  };

  return (
    <div style={{ display: 'flex', maxWidth: '1400px', margin: '0 auto', padding: '20px', gap: '20px', color: '#fff', background: '#121212', minHeight: '95vh', fontFamily: 'Segoe UI' }}>
      
      <CodeEditor 
        fileName={fileName} setFileName={setFileName}
        javaCode={javaCode} setJavaCode={setJavaCode}
        isSending={isSending}
        onNewFile={handleNewFile}
        onSave={() => saveFile(fileName, javaCode)}
      />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <FileExplorer 
          files={serverFiles}
          isCompiling={isCompiling}
          onRefresh={loadFiles}
          onDelete={deleteFile}
          onCompile={compileFile}
        />
        
        <Terminal 
          logs={compileResult} 
          onClear={clearLogs} 
        />
      </div>

    </div>
  );
}

export default App;