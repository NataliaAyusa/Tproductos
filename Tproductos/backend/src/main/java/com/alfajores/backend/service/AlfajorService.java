package com.alfajores.backend.service;

import com.alfajores.backend.model.Alfajor;
import com.alfajores.backend.repository.AlfajorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AlfajorService {

    @Autowired
    private AlfajorRepository alfajorRepository;

    // 1. Obtener la lista de todos los alfajores
    public List<Alfajor> obtenerTodos() {
        return alfajorRepository.findAll();
    }

    // 2. Buscar un alfajor por su ID (si no existe, tira error)
    public Alfajor buscarPorId(Long id) {
        return alfajorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("El alfajor con ID " + id + " no fue encontrado."));
    }

    // 3. Guardar un nuevo alfajor con validaciones de negocio
    public Alfajor guardarAlfajor(Alfajor alfajor) {
        validarDatos(alfajor);
        return alfajorRepository.save(alfajor);
    }

    // 4. Actualizar un alfajor existente (nombre, precio y stock)
    public Alfajor actualizarAlfajor(Long id, Alfajor datosActualizados) {
        validarDatos(datosActualizados);
        Alfajor existente = buscarPorId(id);

        existente.setNombre(datosActualizados.getNombre());
        existente.setPrecio(datosActualizados.getPrecio());
        existente.setStock(datosActualizados.getStock());

        return alfajorRepository.save(existente);
    }

    // 5. Eliminar un alfajor por su ID
    public void eliminarAlfajor(Long id) {
        Alfajor alfajor = buscarPorId(id);
        alfajorRepository.delete(alfajor);
    }

    private void validarDatos(Alfajor alfajor) {
        if (alfajor.getPrecio() == null || alfajor.getPrecio() <= 0) {
            throw new RuntimeException("El precio del alfajor debe ser mayor a cero.");
        }
        if (alfajor.getStock() == null || alfajor.getStock() < 0) {
            throw new RuntimeException("El stock no puede ser negativo.");
        }
    }
}