package com.alfajores.backend.service;

import com.alfajores.backend.model.Alfajor;
import com.alfajores.backend.model.DetalleVenta;
import com.alfajores.backend.model.Venta;
import com.alfajores.backend.dto.ItemCompraDTO; // 👈 ¡Acá importamos el DTO!
import com.alfajores.backend.repository.AlfajorRepository;
import com.alfajores.backend.repository.VentaRepository; // 👈 ¡Acá importamos el repositorio!

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class VentaService {

    @Autowired
    private VentaRepository ventaRepository;

    @Autowired
    private AlfajorRepository alfajorRepository;

    public Venta registrarVenta(List<ItemCompraDTO> itemsDto) {
        Venta nuevaVenta = new Venta();
        double totalCalculado = 0.0;
        
        List<DetalleVenta> detalles = new ArrayList<>();

        for (ItemCompraDTO itemDto : itemsDto) {
            Alfajor alfajor = alfajorRepository.findById(itemDto.getAlfajorId())
                    .orElseThrow(() -> new RuntimeException("Alfajor no encontrado"));

            if (alfajor.getStock() < itemDto.getCantidad()) {
                throw new RuntimeException("No hay stock suficiente para: " + alfajor.getNombre());
            }

            alfajor.setStock(alfajor.getStock() - itemDto.getCantidad());
            alfajorRepository.save(alfajor);

            DetalleVenta detalle = new DetalleVenta();
            detalle.setVenta(nuevaVenta);
            detalle.setAlfajor(alfajor);
            detalle.setCantidad(itemDto.getCantidad());
            detalle.setPrecioUnitario(alfajor.getPrecio());

            detalles.add(detalle);
            totalCalculado += alfajor.getPrecio() * itemDto.getCantidad();
        }

        nuevaVenta.setTotalCompra(totalCalculado);
        nuevaVenta.setFecha(LocalDateTime.now());
        nuevaVenta.setDetalles(detalles);

        return ventaRepository.save(nuevaVenta);
    }
}