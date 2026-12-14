package com.cadastro.clientes.service;

import com.cadastro.clientes.dto.ClienteRequestDTO;
import com.cadastro.clientes.dto.ClienteResponseDTO;
import com.cadastro.clientes.exception.BusinessException;
import com.cadastro.clientes.exception.ResourceNotFoundException;
import com.cadastro.clientes.model.Cliente;
import com.cadastro.clientes.repository.ClienteRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ClienteService {

    private final ClienteRepository clienteRepository;

    public ClienteService(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    @Transactional(readOnly = true)
    public List<ClienteResponseDTO> listarTodos(String busca) {
        List<Cliente> clientes;
        if (busca != null && !busca.isBlank()) {
            clientes = clienteRepository.buscarPorTermo(busca.trim());
        } else {
            clientes = clienteRepository.findAllByOrderByIdDesc();
        }
        return clientes.stream().map(ClienteResponseDTO::fromEntity).toList();
    }

    @Transactional(readOnly = true)
    public ClienteResponseDTO buscarPorId(Long id) {
        Cliente cliente = findOrThrow(id);
        return ClienteResponseDTO.fromEntity(cliente);
    }

    @Transactional
    public ClienteResponseDTO criar(ClienteRequestDTO dto) {
        String nome = dto.nome().trim();
        String email = dto.email().trim().toLowerCase();
        String telefone = formatarTelefone(dto.telefone());
        String cpf = formatarCpf(dto.cpf());

        if (clienteRepository.existsByEmailIgnoreCase(email)) {
            throw new BusinessException("Já existe um cliente cadastrado com este e-mail.");
        }
        if (clienteRepository.existsByCpf(cpf)) {
            throw new BusinessException("Já existe um cliente cadastrado com este CPF.");
        }

        Cliente cliente = new Cliente(nome, email, telefone, cpf);
        Cliente salvo = clienteRepository.save(cliente);
        return ClienteResponseDTO.fromEntity(salvo);
    }

    @Transactional
    public ClienteResponseDTO atualizar(Long id, ClienteRequestDTO dto) {
        Cliente cliente = findOrThrow(id);

        String nome = dto.nome().trim();
        String email = dto.email().trim().toLowerCase();
        String telefone = formatarTelefone(dto.telefone());
        String cpf = formatarCpf(dto.cpf());

        if (clienteRepository.existsByEmailIgnoreCaseAndIdNot(email, id)) {
            throw new BusinessException("Já existe outro cliente cadastrado com este e-mail.");
        }
        if (clienteRepository.existsByCpfAndIdNot(cpf, id)) {
            throw new BusinessException("Já existe outro cliente cadastrado com este CPF.");
        }

        cliente.setNome(nome);
        cliente.setEmail(email);
        cliente.setTelefone(telefone);
        cliente.setCpf(cpf);

        Cliente atualizado = clienteRepository.save(cliente);
        return ClienteResponseDTO.fromEntity(atualizado);
    }

    @Transactional
    public void excluir(Long id) {
        Cliente cliente = findOrThrow(id);
        clienteRepository.delete(cliente);
    }

    private Cliente findOrThrow(Long id) {
        return clienteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado com o ID: " + id));
    }

    private String formatarCpf(String cpf) {
        String digits = cpf.replaceAll("\\D", "");
        if (digits.length() != 11) {
            throw new BusinessException("CPF deve conter exatamente 11 dígitos.");
        }
        return String.format("%s.%s.%s-%s",
                digits.substring(0, 3),
                digits.substring(3, 6),
                digits.substring(6, 9),
                digits.substring(9, 11));
    }

    private String formatarTelefone(String telefone) {
        String digits = telefone.replaceAll("\\D", "");
        if (digits.length() == 11) {
            return String.format("(%s) %s-%s",
                    digits.substring(0, 2),
                    digits.substring(2, 7),
                    digits.substring(7, 11));
        }
        if (digits.length() == 10) {
            return String.format("(%s) %s-%s",
                    digits.substring(0, 2),
                    digits.substring(2, 6),
                    digits.substring(6, 10));
        }
        return telefone.trim();
    }
}
