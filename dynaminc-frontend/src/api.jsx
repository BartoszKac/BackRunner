const BASE_URL = 'http://localhost:8081/app';

// Wysyłanie kodu do zapisania na serwerze
export const saveJavaFile = async (fileName, javaCode) => {
  const response = await fetch(`${BASE_URL}/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: fileName, code: javaCode }),
  });
  
  if (!response.ok) {
    throw new Error('Błąd zapisu pliku');
  }
  return response;
};

// Pobieranie listy plików z serwera
export const fetchServerFiles = async () => {
  const response = await fetch(`${BASE_URL}/info`);
  
  if (!response.ok) {
    throw new Error('Nie udało się pobrać listy plików');
  }
  
  const text = await response.text();
  // Zwracamy od razu wyczyszczoną tablicę
  return text.replace(/[\[\]]/g, '').split(/[, \n]+/).filter(f => f.trim().length > 0);
};
// ... istniejące funkcje (saveJavaFile, fetchServerFiles, compileJavaFile)

// Usuwanie pliku
export const deleteJavaFile = async (fileName) => {
  const cleanName = fileName.replace('.java', '');
  // Zgodnie z Twoim backendem używamy tu domyślnego GET (fetch bez opcji to GET)
  const response = await fetch(`${BASE_URL}/delete/${cleanName}`);
  
  if (!response.ok) {
    throw new Error('Błąd podczas usuwania pliku');
  }
  return response;
};

// Zlecenie kompilacji
export const compileJavaFile = async (fileName) => {
  const cleanName = fileName.replace('.java', '');
  const response = await fetch(`${BASE_URL}/compile/${cleanName}`);
  
  if (!response.ok) {
    throw new Error('Błąd komunikacji z endpointem kompilacji');
  }
  return response;
};