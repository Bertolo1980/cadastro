package com.cadastro.clientes.config;

import com.cadastro.clientes.model.Cliente;
import com.cadastro.clientes.repository.ClienteRepository;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("!test")
public class DataSeeder implements CommandLineRunner {

    private final ClienteRepository clienteRepository;

    public DataSeeder(ClienteRepository clienteRepository) {
        this.clienteRepository = clienteRepository;
    }

    @Override
    public void run(String... args) {
        if (clienteRepository.count() == 0) {
            clienteRepository.saveAll(List.of(
                    new Cliente("Ana Carolina Silva", "ana.silva@email.com", "(11) 98765-4321", "123.456.789-01"),
                    new Cliente("Bruno Henrique Oliveira", "bruno.oliveira@email.com", "(21) 99812-3344", "234.567.890-12"),
                    new Cliente("Camila Ferreira Santos", "camila.santos@email.com", "(31) 97654-1122", "345.678.901-23"),
                    new Cliente("Diego Almeida Costa", "diego.costa@email.com", "(41) 99123-7788", "456.789.012-34")
            ));
        }
    }
}
