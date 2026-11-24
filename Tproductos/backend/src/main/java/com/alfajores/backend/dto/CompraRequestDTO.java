package com.alfajores.backend.dto;

import java.util.List;

public class CompraRequestDTO {
    private List<ItemCompraDTO> items;

    public List<ItemCompraDTO> getItems() {
        return items;
    }

    public void setItems(List<ItemCompraDTO> items) {
        this.items = items;
    }
}