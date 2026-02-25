package com.example.DynamicCode.service;

import com.example.DynamicCode.service.util.FilesSave;
import com.example.DynamicCode.model.CodeRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Service
public class AplicationService {

    @Autowired
    FilesSave files;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    private final String workingDir = System.getProperty("user.dir") + File.separator + "app";

    public int SavaCode(CodeRequest code) {
        String fileName = code.getName() + ".java";
        files.writeString(code.getName());
        try {
            Path dirPath = Paths.get(workingDir);
            if (!Files.exists(dirPath)) Files.createDirectories(dirPath);

            Path path = Paths.get(workingDir, fileName);
            Files.writeString(path, code.getCode());
            return 0;
        } catch (Exception e) {
            e.printStackTrace();
            return -1;
        }
    }
    public String GetInfo() {
        return files.toString();
    }

    public String Delete(String name) {
        files.deleteString(name);
        String fileName = name + ".java";
        String fileNameclass = name + ".class";
        try {
            Path path = Paths.get(workingDir, fileName);
            Path pathclass = Paths.get(workingDir, fileNameclass);
            if (Files.exists(path)) {
                Files.delete(path);
                if(Files.exists(pathclass)) {
                    Files.delete(pathclass);
                }else {
                    System.out.println("Nie znaleziono pliku " + fileNameclass + " do usunięcia.");
                }
                return "Plik " + fileName + " został usunięty.";
            } else {
                return "Plik " + fileName + " nie istnieje.";
            }
        } catch (IOException e) {
            e.printStackTrace();
            return "Błąd podczas usuwania pliku: " + e.getMessage();
        }
    }

    public void CompileandRun(String name) {
        // Sprawdzamy, czy plik istnieje, zanim odpalimy wątek
        Path sourcePath = Paths.get(workingDir, name + ".java");
        if (!Files.exists(sourcePath)) {
            sendToFrontend("BŁĄD: Nie znaleziono pliku " + name + ".java w " + workingDir);
            return;
        }
        System.out.println("Starting compile and run process for: " + name);
        new Thread(() -> {
            try {
                sendToFrontend("--- Rozpoczynam proces dla: " + name + " ---");

                // 1. KOMPILACJA
                sendToFrontend(">>> Kompilacja...");
                ProcessBuilder compileBuilder = new ProcessBuilder("javac", "-d", ".", name + ".java");
                compileBuilder.directory(new File(workingDir));
                compileBuilder.redirectErrorStream(true); // Łączymy błędy z wyjściem standardowym

                Process compileProcess = compileBuilder.start();

                // Czytamy wyjście kompilatora na bieżąco
                try (BufferedReader reader = new BufferedReader(new InputStreamReader(compileProcess.getInputStream()))) {
                    String line;
                    while ((line = reader.readLine()) != null) {
                        sendToFrontend("[KOMPILATOR]: " + line);
                    }
                }

                if (compileProcess.waitFor() != 0) {
                    sendToFrontend("!!! BŁĄD KOMPILACJI - Przerwano uruchamianie !!!");
                    return;
                }

                // 2. URUCHOMIENIE
                sendToFrontend(">>> Uruchamianie aplikacji...");
                ProcessBuilder runBuilder = new ProcessBuilder("java", "-cp", ".", name);
                runBuilder.directory(new File(workingDir));
                runBuilder.redirectErrorStream(true);

                Process runProcess = runBuilder.start();

                // Czytamy wyjście programu na żywo
                try (BufferedReader reader = new BufferedReader(new InputStreamReader(runProcess.getInputStream()))) {
                    String line;
                    while ((line = reader.readLine()) != null) {
                        sendToFrontend(line); // Tutaj wpadnie Twoje "No i działa!"
                    }
                }

                int exitCode = runProcess.waitFor();
                sendToFrontend("--- Proces zakończony (exit code: " + exitCode + ") ---");

            } catch (IOException | InterruptedException e) {
                sendToFrontend("BŁĄD SYSTEMOWY: " + e.getMessage());
                e.printStackTrace();
            }
        }).start();
    }

    private String readAllStream(java.io.InputStream is) throws IOException {
        BufferedReader reader = new BufferedReader(new InputStreamReader(is));
        StringBuilder sb = new StringBuilder();
        String line;
        while ((line = reader.readLine()) != null) {
            sb.append(line).append("\n");
        }
        return sb.toString();
    }

    private void sendToFrontend(String message) {
        messagingTemplate.convertAndSend("/topic/output", message);
    }
}