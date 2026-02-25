package com.example.DynamicCode.controler;

import com.example.DynamicCode.model.CodeRequest;
import com.example.DynamicCode.service.AplicationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/app")
@CrossOrigin(origins = "http://localhost:5173")
public class Aplication {

    @Autowired
    AplicationService aplicationService;




    @PostMapping("/")
        public String index(@RequestBody CodeRequest code) {
        System.out.println("Received code: " + code.getCode());
        aplicationService.SavaCode(code);
        return code.getCode();
    }
        @GetMapping("/info")
        public String GetInfo(){
       return aplicationService.GetInfo();
        }

        @GetMapping("/compile/{name}")
        public String Compile(@PathVariable String name){
             aplicationService.CompileandRun(name);
            return "Kompilacja i uruchomienie rozpoczęte dla: " + name;
        }
    @GetMapping("/delete/{name}")
    public String delete(@PathVariable String name){
        aplicationService.Delete(name);
        return "Kompilacja i uruchomienie rozpoczęte dla: " + name;
    }


}
