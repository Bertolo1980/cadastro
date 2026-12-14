package com.cadastro.clientes.dto;

import com.cadastro.clientes.model.Cliente;
import java.time.LocalDateTime;

public record ClienteResponseDTO(
        Long id,
        String nome,
        String email,
        String telefone,
        String cpf,
        LocalDateTime criadoEm,
        LocalDateTime atualizadoEm
) {
    public static ClienteResponseDTO fromEntity(Cliente cliente) {
        return new ClienteResponseDTO(
                cliente.getId(),
                cliente.getNome(),
                cliente.getEmail(),
                cliente.getTelefone(),
                cliente.getCpf(),
                cliente.getCriadoEm(),
                cliente.getAtualizadoEm()
        );
    }
}
