package com.alfajores.backend.dto;

public class ItemCompraDTO {
    private Long alfajorId;
    private Integer cantidad;

    // Getters y Setters
    public Long getAlfajorId() { return alfajorId; }
    public void setAlfajorId(Long alfajorId) { this.alfajorId = alfajorId; }

    public Integer getCantidad() { return cantidad; }
    public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }
}