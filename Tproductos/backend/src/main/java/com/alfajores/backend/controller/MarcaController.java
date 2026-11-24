package com.alfajores.backend.controller;

import com.alfajores.backend.model.Marca;
import com.alfajores.backend.repository.MarcaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/marcas")
@CrossOrigin(origins = "*") 
public class MarcaController {

    @Autowired
    private MarcaRepository marcaRepository;

   
    @GetMapping
    public List<Marca> listarMarcas() {
        return marcaRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> guardarMarca(@RequestBody Marca marca) {
        // Validamos si ya existe una marca con ese nombre 
        Optional<Marca> marcaExistente = marcaRepository.findByNombre(marca.getNombre());

        if (marcaExistente.isPresent()) {
            return ResponseEntity
                    .status(HttpStatus.CONFLICT) 
                    .body("Error: La marca '" + marca.getNombre() + "' ya se encuentra registrada.");
        }

        Marca nuevaMarca = marcaRepository.save(marca);
        return new ResponseEntity<>(nuevaMarca, HttpStatus.CREATED);
    }
}