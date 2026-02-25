import { useState, useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import { saveJavaFile, fetchServerFiles, compileJavaFile, deleteJavaFile } from '../api'; // Dostosuj ścieżkę

export const useIde = (wsUrl) => {
  const [isSending, setIsSending] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);
  const [serverFiles, setServerFiles] = useState([]);
  const [compileResult, setCompileResult] = useState('');
  
  const stompClient = useRef(null);

  // WebSocket Setup
  useEffect(() => {
    const connectWS = () => {
      try {
        const socket = new SockJS(wsUrl);
        stompClient.current = Stomp.over(socket);
        stompClient.current.debug = null; 

        stompClient.current.connect({}, 
          () => {
            setCompileResult(prev => prev + ">>> SYSTEM: Połączono z serwerem logów.\n");
            stompClient.current.subscribe('/topic/output', (message) => {
              setCompileResult(prev => prev + message.body + '\n');
            });
          }, 
          (err) => {
            setCompileResult(prev => prev + "!!! BŁĄD: Brak połączenia z serwerem logów !!!\n");
            console.error(err);
          }
        );
      } catch (err) {
        setCompileResult(prev => prev + "!!! BŁĄD KRYTYCZNY JS: " + err.message + " !!!\n");
      }
    };

    connectWS();
    return () => {
      if (stompClient.current && stompClient.current.connected) {
        stompClient.current.disconnect();
      }
    };
  }, [wsUrl]);

  const loadFiles = async () => {
    try {
      const filesArray = await fetchServerFiles();
      setServerFiles(filesArray);
    } catch (error) {
      setCompileResult(prev => prev + "!!! Nie udało się pobrać listy plików !!!\n");
    }
  };

  const saveFile = async (fileName, javaCode) => {
    if (!fileName.trim() || !javaCode.trim()) return;
    setIsSending(true);
    try {
      await saveJavaFile(fileName, javaCode);
      setCompileResult(prev => prev + `> Zapisano i zsynchronizowano: ${fileName}.java\n`);
      loadFiles(); 
    } catch (error) {
      setCompileResult(prev => prev + "!!! Błąd zapisu pliku na serwerze !!!\n");
    } finally {
      setIsSending(false);
    }
  };

  const compileFile = async (nameOnly) => {
    if (isCompiling) return;
    setIsCompiling(true);
    setCompileResult(prev => prev + `--- Uruchamianie: ${nameOnly} ---\n`);
    try {
      await compileJavaFile(nameOnly);
    } catch (error) {
      setCompileResult(prev => prev + '!!! Błąd endpointa kompilacji !!!\n');
    } finally {
      setIsCompiling(false);
    }
  };

  const deleteFile = async (nameOnly) => {
    if (!window.confirm(`Usunąć ${nameOnly}.java?`)) return;
    try {
      await deleteJavaFile(nameOnly);
      setCompileResult(prev => prev + `> Usunięto: ${nameOnly}.java\n`);
      loadFiles();
    } catch (error) {
      setCompileResult(prev => prev + `!!! Błąd podczas usuwania !!!\n`);
    }
  };

  const clearLogs = () => setCompileResult('');
  const addLog = (log) => setCompileResult(prev => prev + log + '\n');

  return {
    isSending,
    isCompiling,
    serverFiles,
    compileResult,
    loadFiles,
    saveFile,
    compileFile,
    deleteFile,
    clearLogs,
    addLog
  };
};