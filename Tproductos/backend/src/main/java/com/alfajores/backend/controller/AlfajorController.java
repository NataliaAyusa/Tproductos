package com.alfajores.backend.controller;

import com.alfajores.backend.model.Alfajor;
import com.alfajores.backend.service.AlfajorService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alfajores")
@CrossOrigin(origins = "*")
public class AlfajorController {

    @Autowired
    private AlfajorService alfajorService;

    
    @GetMapping
    public List<Alfajor> listarAlfajores() {
        return alfajorService.obtenerTodos();
    }

    
    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerPorId(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(alfajorService.buscarPorId(id));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @PostMapping
    public ResponseEntity<?> guardarAlfajor(@RequestBody Alfajor alfajor) {
        try {
            Alfajor creado = alfajorService.guardarAlfajor(alfajor);
            return ResponseEntity.status(HttpStatus.CREATED).body(creado);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarAlfajor(@PathVariable Long id, @RequestBody Alfajor alfajor) {
        try {
            Alfajor actualizado = alfajorService.actualizarAlfajor(id, alfajor);
            return ResponseEntity.ok(actualizado);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarAlfajor(@PathVariable Long id) {
        try {
            alfajorService.eliminarAlfajor(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }
}